export interface HourlyReportResponse {
    SAO_PAULO: {
        VENDAS: ProcessData;
        MRO: ProcessData;
    };
    ITAJUBA: {
        VENDAS: ProcessData;
        MRO: ProcessData;
    };
    details: {
        VENDAS: ProcessDetail[];
        MRO: ProcessDetail[];
    };
}

export interface ProcessData {
    PROGRAMADO: number;
    REALIZADO: number;
    PERCENTUAL?: number;
}

export interface ProcessDetail {
    local: string;
    remessa: string;
    status: string;
    cliente: string;
    prioridade: string;
    tipo: string;
    data_picking: string;
    nota_fiscal: string;
    observacao: string;
    statusColor: string;
}