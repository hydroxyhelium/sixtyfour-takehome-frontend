import { MainLayout } from './components/layout/MainLayout';
import { Sidebar } from './components/workflow/Sidebar';
import { WorkflowCanvas } from './components/workflow/WorkflowCanvas';
import { ConfigModal } from './components/workflow/ConfigModal';
import { ExecutionStatusView } from './components/workflow/ExecutionStatusView';
import { DndContext, DragOverlay, closestCenter, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useState, useEffect } from 'react';
import { type WorkflowBlock, AVAILABLE_BLOCKS, type BlockType } from './types/workflow';
import { api } from './api/client';
import { type RunResponse, type RunResultResponse, RunStatus } from './api/types';

function App() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<WorkflowBlock[]>([]);
  const [configuringBlockId, setConfiguringBlockId] = useState<string | null>(null);

  // Execution state
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionRunId, setExecutionRunId] = useState<string | null>(null);
  const [runParams, setRunParams] = useState<RunResponse | null>(null);
  const [runResults, setRunResults] = useState<RunResultResponse | null>(null);

  useEffect(() => {
    let intervalId: ReturnType<typeof setTimeout>;

    const pollStatus = async () => {
      if (!executionRunId) return;

      try {
        const statusRes = await api.getRunStatus(executionRunId);
        setRunParams(statusRes);

        if (statusRes.status === RunStatus.COMPLETED) {
          setIsExecuting(false);
          // Fetch results
          const resultsRes = await api.getRunResults(executionRunId);
          setRunResults(resultsRes);
          clearInterval(intervalId);
        } else if (statusRes.status === RunStatus.FAILED || statusRes.status === RunStatus.CANCELLED) {
          setIsExecuting(false);
          clearInterval(intervalId);
        }
      } catch (err) {
        console.error("Failed to poll status", err);
      }
    };

    if (executionRunId && isExecuting) {
      // Poll every 2 seconds
      intervalId = setInterval(pollStatus, 2000);
      pollStatus(); // Initial call
    }

    return () => clearInterval(intervalId);
  }, [executionRunId, isExecuting]);

  const handleRunWorkflow = async () => {
    // Collect the workflow components
    const payload = {
      name: `Workflow Run ${new Date().toLocaleString()}`,
      blocks: blocks.map(b => ({
        block_type: b.definition.type,
        config: b.config
      }))
    };

    setIsExecuting(true);
    setRunParams(null);
    setRunResults(null);

    try {
      console.log("Submitting workflow:", payload);
      const workflowRes = await api.createWorkflow(payload);
      const runRes = await api.startRun(workflowRes.id);

      setExecutionRunId(runRes.run_id);

      // Initialize a mock runParams immediately for the UI to show PENDING
      setRunParams({
        id: runRes.run_id,
        workflow_id: workflowRes.id,
        status: runRes.status,
        started_at: new Date().toISOString(),
        completed_at: null,
        error: null,
        block_runs: []
      });
      console.log("Started run:", runRes.run_id);
    } catch (err) {
      console.error("Failed to execute workflow", err);
      setIsExecuting(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    // 1. Dropping from Sidebar to Canvas
    if (active.data.current?.type === 'sidebar-block') {
      const isOverCanvas = over.id === 'workflow-canvas';
      const isOverBlock = over.data.current?.type === 'canvas-block';

      if (isOverCanvas || isOverBlock) {
        const blockType = active.data.current.blockType as BlockType;
        const def = AVAILABLE_BLOCKS.find(b => b.type === blockType);

        if (def) {
          const newBlock: WorkflowBlock = {
            id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            definition: def,
            config: {}
          };

          setBlocks(prev => {
            if (isOverBlock) {
              const overIndex = prev.findIndex(b => b.id === over.id);
              const newArray = [...prev];
              // Insert below the block we hovered over
              newArray.splice(overIndex + 1, 0, newBlock);
              return newArray;
            } else {
              // Append to end if dropped on empty canvas container
              return [...prev, newBlock];
            }
          });

          // Automatically open config modal for blocks that typically need it
          if (blockType !== 'SAVE_CSV' && blockType !== 'FIND_EMAIL') {
            setConfiguringBlockId(newBlock.id);
          }
        }
      }
      return;
    }

    // 2. Reordering within Canvas
    if (active.data.current?.type === 'canvas-block' && active.id !== over.id) {
      setBlocks((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleRemoveBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
  };

  const handleConfigureBlock = (id: string) => {
    setConfiguringBlockId(id);
  };

  const handleSaveConfig = (id: string, config: any) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, config } : b));
  };

  const handleDismissExecution = () => {
    setExecutionRunId(null);
    setRunParams(null);
    setRunResults(null);
  };

  // Find the active block for the overlay
  const activeSidebarBlock = activeId?.toString().startsWith('sidebar-')
    ? AVAILABLE_BLOCKS.find(b => `sidebar-${b.type}` === activeId)
    : null;

  const activeCanvasBlock = blocks.find(b => b.id === activeId);
  const configuringBlock = blocks.find(b => b.id === configuringBlockId) || null;

  return (
    <>
      <DndContext
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <MainLayout
          sidebarContent={<Sidebar />}
          mainContent={
            runParams ? (
              <ExecutionStatusView
                runParams={runParams}
                blocks={blocks}
                results={runResults}
                onDismiss={handleDismissExecution}
              />
            ) : (
              <WorkflowCanvas
                blocks={blocks}
                onRemoveBlock={handleRemoveBlock}
                onConfigureBlock={handleConfigureBlock}
              />
            )
          }
        />

        {!runParams && blocks.length > 0 && (
          <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 50 }}>
            <button
              className="btn btn-primary btn-lg"
              style={{ boxShadow: 'var(--shadow-lg)' }}
              onClick={handleRunWorkflow}
              disabled={isExecuting}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="lucide-play" style={{ width: 16, height: 16, fill: 'currentColor' }}>▶</span>
                {isExecuting ? 'Starting...' : 'Run Workflow'}
              </div>
            </button>
          </div>
        )}

        <DragOverlay dropAnimation={null}>
          {activeSidebarBlock ? (
            <div style={{ padding: '1rem', background: 'var(--bg-accent)', border: '1px solid var(--border-focus)', borderRadius: 'var(--radius-md)', color: 'white', opacity: 0.8 }}>
              Adding: {activeSidebarBlock.label}
            </div>
          ) : null}
          {activeCanvasBlock ? (
            <div style={{ padding: '1rem', background: 'var(--bg-accent)', border: '1px solid var(--border-focus)', borderRadius: 'var(--radius-md)', color: 'white', opacity: 0.8 }}>
              Moving: {activeCanvasBlock.definition.label}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <ConfigModal
        block={configuringBlock}
        isOpen={!!configuringBlockId}
        onClose={() => setConfiguringBlockId(null)}
        onSave={handleSaveConfig}
      />
    </>
  )
}

export default App;
