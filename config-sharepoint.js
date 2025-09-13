// ===== CONFIGURAÇÃO SHAREPOINT - VERSÃO DEPLOY =====
// Edite este arquivo com suas configurações antes do deploy

const SHAREPOINT_CONFIG = {
    // URL do seu site SharePoint
    siteUrl: 'https://osasco.sharepoint.com/sites/Teste12',
    
    // Nome da lista (sem espaços, use _ ou -)
    listName: 'tabela_Importação',
    
    // Configurações de autenticação
    auth: {
        // Método: 'context' para dentro do SharePoint, 'oauth' para aplicações externas
        method: 'context', // ← Mude para 'oauth' se necessário
        
        // Para método OAuth (produção)
        clientId: 'SEU-CLIENT-ID',
        tenantId: 'SEU-TENANT-ID',
        clientSecret: 'SEU-CLIENT-SECRET',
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

// ===== SISTEMA DE CACHE DE TOKENS =====

class TokenCache {
    constructor(config) {
        this.config = config;
        this.cache = new Map();
    }
    
    set(key, token, expiresIn) {
        const expiresAt = Date.now() + (expiresIn * 1000);
        this.cache.set(key, {
            token,
            expiresAt
        });
        
        // Salvar no localStorage se disponível
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(this.config.storageKey, JSON.stringify({
                token,
                expiresAt
            }));
        }
    }
    
    get(key) {
        // Verificar cache em memória
        const cached = this.cache.get(key);
        if (cached && Date.now() < cached.expiresAt) {
            return cached.token;
        }
        
        // Verificar localStorage
        if (typeof localStorage !== 'undefined') {
            try {
                const stored = JSON.parse(localStorage.getItem(this.config.storageKey));
                if (stored && Date.now() < stored.expiresAt) {
                    this.cache.set(key, stored);
                    return stored.token;
                }
            } catch (e) {
                console.warn('Erro ao ler cache do localStorage:', e);
            }
        }
        
        return null;
    }
    
    clear() {
        this.cache.clear();
        if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(this.config.storageKey);
        }
    }
}

// ===== FUNÇÕES DE AUTENTICAÇÃO =====

const tokenCache = new TokenCache(SHAREPOINT_CONFIG.auth.tokenCache);

async function obterTokenAutenticacao() {
    // Verificar cache primeiro
    if (SHAREPOINT_CONFIG.auth.tokenCache.enabled) {
        const cachedToken = tokenCache.get('access_token');
        if (cachedToken) {
            return cachedToken;
        }
    }
    
    let token;
    
    switch (SHAREPOINT_CONFIG.auth.method) {
        case 'context':
            token = obterContextoSharePoint();
            break;
            
        case 'oauth':
            token = await obterTokenOAuth();
            break;
            
        default:
            throw new Error('Método de autenticação não configurado');
    }
    
    // Cache do token se habilitado
    if (SHAREPOINT_CONFIG.auth.tokenCache.enabled && token.accessToken) {
        tokenCache.set('access_token', token, token.expiresIn || 3600);
    }
    
    return token;
}

function obterContextoSharePoint() {
    if (typeof _spPageContextInfo !== 'undefined') {
        return {
            isAuthenticated: true,
            userId: _spPageContextInfo.userId,
            userLogin: _spPageContextInfo.userLoginName,
            siteUrl: _spPageContextInfo.webAbsoluteUrl,
            method: 'context'
        };
    }
    throw new Error('Contexto SharePoint não disponível - certifique-se de que a aplicação está rodando dentro do SharePoint');
}

async function obterTokenOAuth() {
    try {
        const tokenEndpoint = `https://login.microsoftonline.com/${SHAREPOINT_CONFIG.auth.tenantId}/oauth2/v2.0/token`;
        
        const response = await fetch(tokenEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
                client_id: SHAREPOINT_CONFIG.auth.clientId,
                client_secret: SHAREPOINT_CONFIG.auth.clientSecret,
                scope: SHAREPOINT_CONFIG.auth.scopes.join(' '),
                grant_type: 'client_credentials'
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Erro OAuth: ${errorData.error_description || errorData.error}`);
        }
        
        const tokenData = await response.json();
        return {
            isAuthenticated: true,
            accessToken: tokenData.access_token,
            expiresIn: tokenData.expires_in,
            method: 'oauth'
        };
        
    } catch (error) {
        console.error('Erro na autenticação OAuth:', error);
        throw new Error(`Falha na autenticação OAuth: ${error.message}`);
    }
}

// ===== FUNÇÕES DE API COM RETRY =====

async function fazerRequisicaoSharePoint(endpoint, options = {}, retryCount = 0) {
    try {
        const token = await obterTokenAutenticacao();
        const url = `${SHAREPOINT_CONFIG.siteUrl}/_api${endpoint}`;
        
        const defaultHeaders = {
            'Accept': 'application/json;odata=nometadata',
            'Content-Type': 'application/json'
        };
        
        // Adicionar token de autenticação
        if (token.accessToken) {
            defaultHeaders['Authorization'] = `Bearer ${token.accessToken}`;
        }
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), SHAREPOINT_CONFIG.performance.timeout);
        
        const response = await fetch(url, {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers
            },
            credentials: 'include',
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            // Se erro 401, limpar cache e tentar novamente
            if (response.status === 401 && retryCount < SHAREPOINT_CONFIG.performance.retryAttempts) {
                tokenCache.clear();
                await new Promise(resolve => setTimeout(resolve, SHAREPOINT_CONFIG.performance.retryDelay));
                return fazerRequisicaoSharePoint(endpoint, options, retryCount + 1);
            }
            
            throw new Error(`Erro ${response.status}: ${response.statusText}`);
        }
        
        return await response.json();
        
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Timeout na requisição - verifique sua conexão');
        }
        
        console.error('Erro na requisição SharePoint:', error);
        throw error;
    }
}

async function obterFormDigest() {
    try {
        const data = await fazerRequisicaoSharePoint('/contextinfo', {
            method: 'POST'
        });
        return data.FormDigestValue;
    } catch (error) {
        console.error('Erro ao obter Form Digest:', error);
        throw error;
    }
}

// ===== FUNÇÕES CRUD =====

async function carregarRegistrosSharePoint(filtros = {}) {
    try {
        let endpoint = `/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')/items?$select=*&$orderby=Created desc&$top=${SHAREPOINT_CONFIG.performance.pageSize}`;
        
        // Adicionar filtros se fornecidos
        if (filtros.status) {
            endpoint += `&$filter=Status eq '${filtros.status}'`;
        }
        
        if (filtros.busca) {
            const buscaLimpa = filtros.busca.replace(/[^\d]/g, '');
            endpoint += `&$filter=substringof('${filtros.busca}', Nome) or substringof('${buscaLimpa}', CPFCNPJ_LIMPO)`;
        }
        
        const data = await fazerRequisicaoSharePoint(endpoint);
        return data.value || [];
    } catch (error) {
        console.error('Erro ao carregar registros:', error);
        throw error;
    }
}

async function salvarRegistroSharePoint(registro) {
    try {
        const formDigest = await obterFormDigest();
        const endpoint = `/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')/items`;
        
        const data = await fazerRequisicaoSharePoint(endpoint, {
            method: 'POST',
            headers: {
                'X-RequestDigest': formDigest
            },
            body: JSON.stringify(registro)
        });
        
        return data;
    } catch (error) {
        console.error('Erro ao salvar registro:', error);
        throw error;
    }
}

async function atualizarRegistroSharePoint(id, registro) {
    try {
        const formDigest = await obterFormDigest();
        const endpoint = `/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')/items(${id})`;
        
        const data = await fazerRequisicaoSharePoint(endpoint, {
            method: 'PATCH',
            headers: {
                'X-RequestDigest': formDigest,
                'IF-MATCH': '*',
                'X-HTTP-Method': 'MERGE'
            },
            body: JSON.stringify(registro)
        });
        
        return data;
    } catch (error) {
        console.error('Erro ao atualizar registro:', error);
        throw error;
    }
}

async function excluirRegistroSharePoint(id) {
    try {
        const formDigest = await obterFormDigest();
        const endpoint = `/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')/items(${id})`;
        
        await fazerRequisicaoSharePoint(endpoint, {
            method: 'POST',
            headers: {
                'X-RequestDigest': formDigest,
                'IF-MATCH': '*',
                'X-HTTP-Method': 'DELETE'
            }
        });
        
        return true;
    } catch (error) {
        console.error('Erro ao excluir registro:', error);
        throw error;
    }
}

// ===== FUNÇÕES DE TESTE =====

async function testarConexaoCompleta() {
    const resultados = {
        autenticacao: false,
        lista: false,
        leitura: false,
        escrita: false,
        erros: []
    };
    
    try {
        // Teste 1: Autenticação
        const token = await obterTokenAutenticacao();
        resultados.autenticacao = true;
        console.log('✅ Autenticação OK');
        
        // Teste 2: Lista existe
        const lista = await fazerRequisicaoSharePoint(`/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')`);
        resultados.lista = true;
        console.log('✅ Lista encontrada:', lista.Title);
        
        // Teste 3: Leitura
        const items = await carregarRegistrosSharePoint();
        resultados.leitura = true;
        console.log('✅ Leitura OK:', items.length, 'registros');
        
        // Teste 4: Escrita (opcional)
        try {
            const dadosTeste = {
                Nome: 'Teste de Conexão - ' + new Date().toISOString(),
                Status: 'Ativo'
            };
            
            const resultado = await salvarRegistroSharePoint(dadosTeste);
            resultados.escrita = true;
            console.log('✅ Escrita OK:', resultado.Id);
            
            // Limpar registro de teste
            await excluirRegistroSharePoint(resultado.Id);
            console.log('✅ Limpeza OK');
            
        } catch (error) {
            resultados.erros.push('Escrita: ' + error.message);
            console.warn('⚠️ Escrita falhou:', error.message);
        }
        
    } catch (error) {
        resultados.erros.push(error.message);
        console.error('❌ Erro no teste:', error);
    }
    
    return resultados;
}

// ===== EXPORTAR FUNÇÕES =====

if (typeof module !== 'undefined' && module.exports) {
    // Node.js
    module.exports = {
        SHAREPOINT_CONFIG,
        carregarRegistrosSharePoint,
        salvarRegistroSharePoint,
        atualizarRegistroSharePoint,
        excluirRegistroSharePoint,
        testarConexaoCompleta,
        obterTokenAutenticacao
    };
} else {
    // Browser - disponível globalmente
    window.SharePointAPI = {
        config: SHAREPOINT_CONFIG,
        carregarRegistros: carregarRegistrosSharePoint,
        salvarRegistro: salvarRegistroSharePoint,
        atualizarRegistro: atualizarRegistroSharePoint,
        excluirRegistro: excluirRegistroSharePoint,
        testarConexao: testarConexaoCompleta,
        obterToken: obterTokenAutenticacao
    };
}
