// ===== CONFIGURAÇÃO DE EXEMPLO =====
// Copie este arquivo para config-sharepoint.js e edite com suas configurações

const SHAREPOINT_CONFIG = {
    // URL do seu site SharePoint
    siteUrl: 'https://sua-empresa.sharepoint.com/sites/sua-lista',
    
    // Nome da lista (sem espaços, use _ ou -)
    listName: 'geradores_residuos',
    
    // Configurações de autenticação
    auth: {
        // Método: 'context' para dentro do SharePoint, 'oauth' para aplicações externas
        method: 'context', // ← Mude para 'oauth' se necessário
        
        // Para método OAuth (produção)
        clientId: 'SEU-CLIENT-ID-AQUI',
        tenantId: 'SEU-TENANT-ID-AQUI',
        clientSecret: 'SEU-CLIENT-SECRET-AQUI',
        scopes: ['https://graph.microsoft.com/.default'],
        
        // Cache de tokens
        tokenCache: {
            enabled: true,
            maxAge: 3600000, // 1 hora em ms
            storageKey: 'sharepoint_token_cache'
        }
    },
    
    // Configurações de performance
    performance: {
        pageSize: 50,
        timeout: 30000,
        cacheTimeout: 300,
        retryAttempts: 3,
        retryDelay: 1000
    },
    
    // Mapeamento de colunas (SharePoint → Aplicação)
    columnMapping: {
        'Nome': 'nome',
        'Número de PA': 'numeroPA',
        'CPF/CNPJ': 'cpfcnpj',
        'CPFCNPJ_LIMPO': 'cpfcnpjLimpo',
        'Responsável': 'responsavel',
        'Endereço': 'endereco',
        'Complemento': 'complemento',
        'Bairro': 'bairro',
        'Telefone': 'telefone',
        'Celular': 'celular',
        'Email': 'email',
        'Tipo de Atividade': 'tipoAtividade',
        'Programação de Coleta': 'programacaoColeta',
        'Observação': 'observacao',
        'Data de Início': 'dataInicio',
        'Data Final': 'dataFinal',
        'Status': 'status',
        'Entidade': 'entidade'
    },
    
    // Configurações de validação
    validation: {
        maxLengths: {
            Nome: 100,
            'Número de PA': 50,
            'CPF/CNPJ': 18,
            'CPFCNPJ_LIMPO': 14,
            'Responsável': 100,
            'Endereço': 200,
            'Complemento': 100,
            'Bairro': 100,
            'Telefone': 20,
            'Celular': 20,
            'Email': 100,
            'Tipo de Atividade': 100,
            'Programação de Coleta': 100,
            'Observação': 1000,
            'Entidade': 50
        },
        patterns: {
            CPFCNPJ: /^\d{11}$|^\d{14}$/,
            Email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            Telefone: /^\(\d{2}\)\s\d{4,5}-\d{4}$/
        }
    }
};

// ===== INSTRUÇÕES =====
/*
1. Copie este arquivo para config-sharepoint.js
2. Edite as configurações acima com suas informações
3. Salve o arquivo
4. Faça o deploy da aplicação

CONFIGURAÇÕES OBRIGATÓRIAS:
- siteUrl: URL do seu site SharePoint
- listName: Nome da lista no SharePoint
- auth.method: 'context' para dentro do SharePoint

CONFIGURAÇÕES OPCIONAIS:
- auth.clientId, tenantId, clientSecret: Para OAuth
- performance: Para ajustar performance
- validation: Para validações personalizadas
*/
