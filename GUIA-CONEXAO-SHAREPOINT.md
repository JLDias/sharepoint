# 🔗 Guia Completo - Conexão com SharePoint

## 📋 **Visão Geral**

Este guia apresenta **3 métodos** para conectar sua aplicação com o SharePoint, do mais simples ao mais robusto para produção.

---

## 🚀 **Método 1: Contexto SharePoint (Mais Simples)**

### **Quando Usar:**
- ✅ Aplicação será executada **dentro** do SharePoint
- ✅ Usuário já está logado no SharePoint
- ✅ Desenvolvimento rápido e testes

### **Configuração:**
```javascript
// Em config-sharepoint.js
const SHAREPOINT_CONFIG = {
    siteUrl: 'https://osasco.sharepoint.com/sites/Teste12',
    listName: 'tabela_Importação',
    auth: {
        method: 'context'  // ← Mudança aqui
    }
};
```

### **Vantagens:**
- ✅ Zero configuração de autenticação
- ✅ Usa credenciais do usuário logado
- ✅ Funciona imediatamente

### **Desvantagens:**
- ❌ Só funciona dentro do SharePoint
- ❌ Não funciona em aplicações externas

---

## 🔐 **Método 2: OAuth 2.0 (Recomendado para Produção)**

### **Quando Usar:**
- ✅ Aplicação externa (fora do SharePoint)
- ✅ Ambiente de produção
- ✅ Controle total de permissões

### **Passo 1: Registrar Aplicação no Azure AD**

1. **Acesse o Portal Azure:**
   - Vá para: https://portal.azure.com
   - Navegue para "Azure Active Directory" → "App registrations"

2. **Criar Nova Aplicação:**
   ```
   Nome: "CRUD Geradores de Resíduos"
   Supported account types: "Accounts in this organizational directory only"
   Redirect URI: "http://localhost:3000" (para desenvolvimento)
   ```

3. **Configurar Permissões:**
   - API: "Microsoft Graph"
   - Permissões: "Sites.ReadWrite.All" ou "Sites.FullControl.All"

4. **Gerar Client Secret:**
   - Vá em "Certificates & secrets"
   - Clique "New client secret"
   - Copie o valor (só aparece uma vez!)

### **Passo 2: Configurar Aplicação**

```javascript
// Em config-sharepoint.js
const SHAREPOINT_CONFIG = {
    siteUrl: 'https://osasco.sharepoint.com/sites/Teste12',
    listName: 'tabela_Importação',
    auth: {
        method: 'oauth',
        clientId: 'SEU-CLIENT-ID-AQUI',
        tenantId: 'SEU-TENANT-ID-AQUI',
        clientSecret: 'SEU-CLIENT-SECRET-AQUI',
        scopes: ['https://graph.microsoft.com/.default']
    }
};
```

### **Passo 3: Implementar Autenticação OAuth**

```javascript
// Função para obter token OAuth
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
        
        const tokenData = await response.json();
        return {
            isAuthenticated: true,
            accessToken: tokenData.access_token,
            expiresIn: tokenData.expires_in
        };
        
    } catch (error) {
        console.error('Erro na autenticação OAuth:', error);
        throw error;
    }
}
```

---

## 🔑 **Método 3: Autenticação por Usuário (Híbrido)**

### **Quando Usar:**
- ✅ Aplicação externa
- ✅ Cada usuário usa suas próprias credenciais
- ✅ Não quer configurar Azure AD

### **Implementação com MSAL.js:**

```html
<!-- Adicionar no HTML -->
<script src="https://alcdn.msauth.net/browser/2.38.3/js/msal-browser.min.js"></script>
```

```javascript
// Configuração MSAL
const msalConfig = {
    auth: {
        clientId: 'SEU-CLIENT-ID',
        authority: 'https://login.microsoftonline.com/SEU-TENANT-ID',
        redirectUri: 'http://localhost:3000'
    },
    cache: {
        cacheLocation: 'sessionStorage',
        storeAuthStateInCookie: false
    }
};

const msalInstance = new msal.PublicClientApplication(msalConfig);

// Função de login
async function loginUsuario() {
    try {
        const loginResponse = await msalInstance.loginPopup({
            scopes: ['https://graph.microsoft.com/Sites.ReadWrite.All']
        });
        
        return {
            isAuthenticated: true,
            accessToken: loginResponse.accessToken,
            account: loginResponse.account
        };
    } catch (error) {
        console.error('Erro no login:', error);
        throw error;
    }
}
```

---

## 🛠️ **Configuração Recomendada para Seu Projeto**

### **Para Desenvolvimento (Agora):**

```javascript
// config-sharepoint.js - Versão para desenvolvimento
const SHAREPOINT_CONFIG = {
    siteUrl: 'https://osasco.sharepoint.com/sites/Teste12',
    listName: 'tabela_Importação',
    auth: {
        method: 'context', // ← Usar contexto para testes
        // Fallback para quando não estiver no SharePoint
        fallbackMethod: 'oauth'
    },
    // ... resto da configuração
};
```

### **Para Produção:**

```javascript
// config-sharepoint.js - Versão para produção
const SHAREPOINT_CONFIG = {
    siteUrl: 'https://osasco.sharepoint.com/sites/Teste12',
    listName: 'tabela_Importação',
    auth: {
        method: 'oauth',
        clientId: process.env.SHAREPOINT_CLIENT_ID,
        tenantId: process.env.SHAREPOINT_TENANT_ID,
        clientSecret: process.env.SHAREPOINT_CLIENT_SECRET,
        scopes: ['https://graph.microsoft.com/.default']
    },
    // ... resto da configuração
};
```

---

## 🔧 **Implementação Prática**

### **1. Atualizar Função de Autenticação:**

```javascript
async function obterTokenAutenticacao() {
    switch (SHAREPOINT_CONFIG.auth.method) {
        case 'context':
            return obterContextoSharePoint();
            
        case 'oauth':
            return obterTokenOAuth();
            
        case 'msal':
            return await loginUsuario();
            
        default:
            throw new Error('Método de autenticação não configurado');
    }
}
```

### **2. Melhorar Tratamento de Erros:**

```javascript
async function fazerRequisicaoSharePoint(endpoint, options = {}) {
    try {
        const token = await obterTokenAutenticacao();
        const url = `${SHAREPOINT_CONFIG.siteUrl}/_api${endpoint}`;
        
        const headers = {
            'Accept': 'application/json;odata=nometadata',
            'Content-Type': 'application/json'
        };
        
        // Adicionar token de autenticação
        if (token.accessToken) {
            headers['Authorization'] = `Bearer ${token.accessToken}`;
        }
        
        const response = await fetch(url, {
            ...options,
            headers: { ...headers, ...options.headers },
            credentials: 'include'
        });
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Não autorizado - faça login novamente');
            } else if (response.status === 403) {
                throw new Error('Sem permissão - contate o administrador');
            } else if (response.status === 404) {
                throw new Error('Lista não encontrada');
            } else {
                throw new Error(`Erro ${response.status}: ${response.statusText}`);
            }
        }
        
        return await response.json();
        
    } catch (error) {
        console.error('Erro na requisição SharePoint:', error);
        throw error;
    }
}
```

---

## 🧪 **Testando a Conexão**

### **1. Teste Básico:**
```javascript
// Adicionar no teste-sharepoint.html
async function testarConexaoCompleta() {
    try {
        // Teste 1: Autenticação
        const token = await obterTokenAutenticacao();
        console.log('✅ Autenticação OK:', token);
        
        // Teste 2: Lista
        const lista = await fazerRequisicaoSharePoint(`/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')`);
        console.log('✅ Lista encontrada:', lista.Title);
        
        // Teste 3: Dados
        const items = await fazerRequisicaoSharePoint(`/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')/items?$top=5`);
        console.log('✅ Dados carregados:', items.value.length, 'registros');
        
        return true;
    } catch (error) {
        console.error('❌ Erro no teste:', error);
        return false;
    }
}
```

### **2. Teste de Escrita:**
```javascript
async function testarEscrita() {
    try {
        const formDigest = await obterFormDigest();
        const dadosTeste = {
            'Nome': 'Teste de Conexão',
            'Status': 'Ativo'
        };
        
        const resultado = await fazerRequisicaoSharePoint(`/web/lists/getbytitle('${SHAREPOINT_CONFIG.listName}')/items`, {
            method: 'POST',
            headers: {
                'X-RequestDigest': formDigest
            },
            body: JSON.stringify(dadosTeste)
        });
        
        console.log('✅ Escrita OK:', resultado);
        return true;
    } catch (error) {
        console.error('❌ Erro na escrita:', error);
        return false;
    }
}
```

---

## 📝 **Checklist de Implementação**

### **Desenvolvimento:**
- [ ] Configurar método 'context' para testes
- [ ] Testar conexão básica
- [ ] Verificar permissões na lista
- [ ] Testar CRUD completo

### **Produção:**
- [ ] Registrar aplicação no Azure AD
- [ ] Configurar OAuth 2.0
- [ ] Implementar renovação de tokens
- [ ] Adicionar logs de auditoria
- [ ] Configurar variáveis de ambiente
- [ ] Testar com usuários reais

---

## 🚨 **Problemas Comuns e Soluções**

### **Erro 401 - Não Autorizado:**
```javascript
// Verificar se o token está válido
if (token.expiresIn && Date.now() > token.expiresIn) {
    // Renovar token
    return await obterTokenAutenticacao();
}
```

### **Erro 403 - Sem Permissão:**
- Verificar permissões da aplicação no Azure AD
- Confirmar que o usuário tem acesso à lista
- Verificar se a lista existe

### **Erro CORS:**
- Usar o mesmo domínio para desenvolvimento
- Configurar CORS no SharePoint (se possível)
- Usar proxy para desenvolvimento

---

## 💡 **Dicas Finais**

1. **Sempre teste primeiro** com método 'context'
2. **Use variáveis de ambiente** para credenciais
3. **Implemente cache** para tokens
4. **Adicione logs** para debugging
5. **Teste com dados reais** antes de ir para produção

---

**🎯 Recomendação:** Comece com o **Método 1 (Context)** para testes rápidos, depois implemente o **Método 2 (OAuth)** para produção!
