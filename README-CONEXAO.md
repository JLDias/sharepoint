# 🔗 Guia de Conexão SharePoint

## 🚀 **Configuração Rápida**

### **1. Configuração Automática (Recomendado)**
```bash
# Executar o configurador interativo
npm run config

# Seguir as instruções na tela
# O script irá:
# - Coletar suas configurações
# - Validar as informações
# - Gerar os arquivos de configuração
# - Criar arquivos de teste
```

### **2. Configuração Manual**
Edite o arquivo `src/config-sharepoint.js` com suas informações:

```javascript
const SHAREPOINT_CONFIG = {
    siteUrl: 'https://seu-site.sharepoint.com/sites/sua-lista',
    listName: 'sua_lista',
    auth: {
        method: 'context', // ou 'oauth' para produção
        // ... outras configurações
    }
};
```

---

## 🧪 **Testando a Conexão**

### **Teste Simples**
```bash
npm start
# Acesse: http://localhost:3000/teste-sharepoint.html
```

### **Teste Avançado**
```bash
npm start
# Acesse: http://localhost:3000/teste-conexao-avancado.html
```

### **Comandos Disponíveis**
```bash
npm run config      # Configurar SharePoint
npm run test        # Teste avançado
npm run test-simple # Teste simples
npm start          # Iniciar aplicação
```

---

## 🔐 **Métodos de Autenticação**

### **1. Context (Mais Simples)**
- ✅ Funciona dentro do SharePoint
- ✅ Zero configuração
- ❌ Não funciona em aplicações externas

```javascript
auth: {
    method: 'context'
}
```

### **2. OAuth (Produção)**
- ✅ Funciona em aplicações externas
- ✅ Controle total de permissões
- ❌ Requer configuração no Azure AD

```javascript
auth: {
    method: 'oauth',
    clientId: 'seu-client-id',
    tenantId: 'seu-tenant-id',
    clientSecret: 'seu-client-secret'
}
```

### **3. MSAL (Usuário Individual)**
- ✅ Cada usuário usa suas credenciais
- ✅ Não precisa de client secret
- ❌ Requer login do usuário

```javascript
auth: {
    method: 'msal',
    clientId: 'seu-client-id',
    tenantId: 'seu-tenant-id'
}
```

---

## 📋 **Configuração OAuth no Azure AD**

### **Passo 1: Registrar Aplicação**
1. Acesse: https://portal.azure.com
2. Vá para: **Azure Active Directory** → **App registrations**
3. Clique em **New registration**
4. Preencha:
   - **Name**: "CRUD Geradores de Resíduos"
   - **Supported account types**: "Accounts in this organizational directory only"
   - **Redirect URI**: `http://localhost:3000` (desenvolvimento)

### **Passo 2: Configurar Permissões**
1. Vá para **API permissions**
2. Clique em **Add a permission**
3. Selecione **Microsoft Graph**
4. Escolha **Application permissions**
5. Adicione: **Sites.ReadWrite.All** ou **Sites.FullControl.All**
6. Clique em **Grant admin consent**

### **Passo 3: Gerar Client Secret**
1. Vá para **Certificates & secrets**
2. Clique em **New client secret**
3. Adicione uma descrição e expiração
4. **Copie o valor** (só aparece uma vez!)

### **Passo 4: Obter IDs**
- **Client ID**: Na página **Overview** da aplicação
- **Tenant ID**: Na página **Overview** do Azure AD

---

## 🔧 **Solução de Problemas**

### **Erro 401 - Não Autorizado**
```bash
# Soluções:
1. Verificar se está logado no SharePoint
2. Limpar cache do navegador
3. Verificar permissões da aplicação
4. Testar com outro usuário
```

### **Erro 404 - Lista Não Encontrada**
```bash
# Soluções:
1. Verificar nome da lista (case-sensitive)
2. Confirmar que a lista existe
3. Verificar permissões de acesso
4. Testar URL diretamente no SharePoint
```

### **Erro CORS**
```bash
# Soluções:
1. Usar mesmo navegador onde está logado
2. Manter aba do SharePoint aberta
3. Não usar modo incógnito
4. Verificar configurações de CORS
```

### **Timeout nas Requisições**
```bash
# Soluções:
1. Verificar conexão com internet
2. Aumentar timeout na configuração
3. Verificar se SharePoint está acessível
4. Testar com menos registros
```

---

## 📊 **Monitoramento e Logs**

### **Logs do Console**
```javascript
// Ativar logs detalhados
localStorage.setItem('debug_sharepoint', 'true');

// Ver logs no console do navegador (F12)
```

### **Teste de Performance**
```javascript
// Testar com diferentes tamanhos de página
const config = {
    performance: {
        pageSize: 10,  // Começar pequeno
        timeout: 60000 // Aumentar timeout
    }
};
```

---

## 🚀 **Deploy para Produção**

### **1. Configurar Variáveis de Ambiente**
```bash
# Criar arquivo .env
SHAREPOINT_CLIENT_ID=seu-client-id
SHAREPOINT_TENANT_ID=seu-tenant-id
SHAREPOINT_CLIENT_SECRET=seu-client-secret
SHAREPOINT_SITE_URL=https://seu-site.sharepoint.com/sites/sua-lista
```

### **2. Atualizar Configuração**
```javascript
// Usar variáveis de ambiente
const SHAREPOINT_CONFIG = {
    siteUrl: process.env.SHAREPOINT_SITE_URL,
    auth: {
        method: 'oauth',
        clientId: process.env.SHAREPOINT_CLIENT_ID,
        tenantId: process.env.SHAREPOINT_TENANT_ID,
        clientSecret: process.env.SHAREPOINT_CLIENT_SECRET
    }
};
```

### **3. Testar em Produção**
```bash
# Executar testes completos
npm run test

# Verificar logs de erro
# Testar com usuários reais
# Monitorar performance
```

---

## 📞 **Suporte**

### **Arquivos de Ajuda**
- `GUIA-CONEXAO-SHAREPOINT.md` - Guia completo
- `teste-conexao-avancado.html` - Teste avançado
- `teste-sharepoint.html` - Teste simples

### **Comandos de Diagnóstico**
```bash
# Verificar configuração
npm run config

# Testar conexão
npm run test

# Ver logs detalhados
# Abrir console do navegador (F12)
```

### **Checklist de Verificação**
- [ ] URL do SharePoint está correta
- [ ] Nome da lista está correto
- [ ] Usuário tem permissões
- [ ] Aplicação registrada no Azure AD (se OAuth)
- [ ] Credenciais estão corretas
- [ ] Teste de conexão passou
- [ ] CRUD completo funcionando

---

**🎯 Dica:** Comece sempre com o **método 'context'** para testes rápidos, depois implemente **OAuth** para produção!
