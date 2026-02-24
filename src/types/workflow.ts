export const BlockType = {
    READ_CSV: 'READ_CSV',
    FILTER: 'FILTER',
    ENRICH_LEAD: 'ENRICH_LEAD',
    FIND_EMAIL: 'FIND_EMAIL',
    SAVE_CSV: 'SAVE_CSV'
} as const;

export type BlockType = typeof BlockType[keyof typeof BlockType];

export interface BlockDefinition {
    type: BlockType;
    label: string;
    description: string;
    icon: string; // We'll use lucide-react icon names or just text for now
    colorTheme: string; // Optional coloring scheme
}

export interface WorkflowBlock {
    id: string; // Unique ID for the block instance on the canvas
    definition: BlockDefinition;
    config: Record<string, any>; // Configuration payload for the backend
}

export const AVAILABLE_BLOCKS: BlockDefinition[] = [
    {
        type: BlockType.READ_CSV,
        label: 'Read CSV',
        description: 'Load a CSV file as the datastore',
        icon: 'FileSpreadsheet',
        colorTheme: 'blue'
    },
    {
        type: BlockType.FILTER,
        label: 'Filter',
        description: 'Filter rows using pandas-like logic',
        icon: 'Filter',
        colorTheme: 'orange'
    },
    {
        type: BlockType.ENRICH_LEAD,
        label: 'Enrich Lead',
        description: 'Enrich data via /enrich-lead endpoint',
        icon: 'Zap',
        colorTheme: 'purple'
    },
    {
        type: BlockType.FIND_EMAIL,
        label: 'Find Email',
        description: 'Find emails via /find-email endpoint',
        icon: 'Mail',
        colorTheme: 'pink'
    },
    {
        type: BlockType.SAVE_CSV,
        label: 'Save CSV',
        description: 'Save output to a CSV file',
        icon: 'Save',
        colorTheme: 'green'
    }
];
