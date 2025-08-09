export interface Group {
    id: string;
    name: string;
    children: string[];
}

export interface Config {
    id: string;
    name: string;
    columns: string[];
}

export interface TreeNode {
    id: string;
    name: string;
    type: 'group' | 'config';
    children?: TreeNode[];
    expanded?: boolean;
}

export interface Column {
    id: string;
    name: string;
    key: string;
    sortable: boolean;
    filterable: boolean;
}

export interface TableData {
    id: string;
    [key: string]: any;
}
