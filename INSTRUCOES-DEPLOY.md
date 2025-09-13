# 🚀 Instruções de Deploy - CRUD Geradores de Resíduos

## 📁 **Arquivos Incluídos**

Esta pasta contém todos os arquivos necessários para fazer deploy da aplicação no SharePoint:

- `index.html` - Aplicação principal
- `config-sharepoint.js` - Configuração do SharePoint
- `teste-sharepoint.html` - Teste simples de conexão
- `teste-conexao-avancado.html` - Teste completo de diagnóstico
- `deploy-sharepoint.html` - Guia visual de deploy
- `README-DEPLOY.md` - Documentação completa

---

## ⚙️ **Configuração Obrigatória**

### **1. Editar Configuração**
Abra o arquivo `config-sharepoint.js` e configure:

```javascript
const SHAREPOINT_CONFIG = {
    // URL do seu site SharePoint
    siteUrl: 'https://SEU-SITE.sharepoint.com/sites/SUA-LISTA',
    
    // Nome da lista (sem espaços, use _ ou -)
    listName: 'SUA_LISTA',
    
    // Método de autenticação
    auth: {
        method: 'context' // Para dentro do SharePoint
    }
};
```

### **2. Criar Lista SharePoint**
Crie uma lista no SharePoint com estas colunas:

| Nome da Coluna | Tipo | Obrigatório |
|----------------|------|-------------|
| Nome | Single line of text | Sim |
| Número de PA | Single line of text | Sim |
| CPF/CNPJ | Single line of text | Sim |
| CPFCNPJ_LIMPO | Single line of text | Sim |
| Responsável | Single line of text | Sim |
| Endereço | Single line of text | Sim |
| Complemento | Single line of text | Não |
| Bairro | Single line of text | Sim |
| Telefone | Single line of text | Sim |
| Celular | Single line of text | Sim |
| Email | Single line of text | Não |
| Tipo de Atividade | Single line of text | Sim |
| Programação de Coleta | Single line of text | Não |
| Observação | Multiple lines of text | Sim |
| Data de Início | Date and Time | Não |
| Data Final | Date and Time | Não |
| Status | Choice (Ativo, Inativo) | Sim |
| Entidade | Choice (Pública, Privada) | Sim |

---

## 🚀 **Métodos de Deploy**

### **Método 1: Dentro do SharePoint (Recomendado)**

1. **Copie todos os arquivos** para uma biblioteca de documentos do SharePoint
2. **Crie uma nova página** no SharePoint
3. **Adicione um Web Part** "Script Editor" ou "Embed"
4. **Cole o conteúdo** do arquivo `index.html`
5. **Salve a página**

### **Método 2: Aplicação Externa**

1. **Configure OAuth** no Azure AD
2. **Altere o método** para 'oauth' em `config-sharepoint.js`
3. **Adicione credenciais** OAuth
4. **Deploy** em servidor web

---

## 🧪 **Testando o Deploy**

### **1. Teste Básico**
1. Acesse a aplicação
2. Verifique se carrega dados
3. Teste criar um registro
4. Teste editar um registro
5. Teste excluir um registro

### **2. Teste Avançado**
1. Acesse `teste-conexao-avancado.html`
2. Execute todos os testes
3. Verifique logs no console (F12)

---

## 🔧 **Solução de Problemas**

### **Erro 401 - Não Autorizado**
- Verifique se está logado no SharePoint
- Confirme permissões na lista
- Teste com outro usuário

### **Erro 404 - Lista Não Encontrada**
- Verifique nome da lista (case-sensitive)
- Confirme que a lista existe
- Verifique permissões de acesso

### **Dados Não Carregam**
- Verifique mapeamento de colunas
- Confirme que as colunas existem na lista
- Teste com dados de exemplo

### **Erro de CORS**
- Use dentro do SharePoint
- Configure CORS se necessário
- Teste com navegador diferente

---

## 📊 **Monitoramento**

### **Logs do Console**
```javascript
// Ativar logs detalhados
localStorage.setItem('debug_sharepoint', 'true');

// Ver logs no console (F12)
```

### **Métricas de Performance**
- Tempo de carregamento
- Número de requisições
- Taxa de erro
- Uso de cache

---

## 🎯 **Checklist de Deploy**

- [ ] Arquivos copiados para SharePoint
- [ ] Configuração editada (`config-sharepoint.js`)
- [ ] Lista criada com colunas corretas
- [ ] Página criada no SharePoint
- [ ] Web Part configurado
- [ ] Teste básico executado
- [ ] Teste avançado executado
- [ ] Usuários treinados
- [ ] Monitoramento configurado

---

## 📞 **Suporte**

### **Arquivos de Ajuda**
- `deploy-sharepoint.html` - Guia visual
- `README-DEPLOY.md` - Documentação completa
- `teste-conexao-avancado.html` - Diagnóstico

### **Comandos Úteis**
```bash
# Verificar configuração
console.log(window.SharePointAPI.config);

# Testar conexão
window.SharePointAPI.testarConexao();

# Limpar cache
localStorage.clear();
```

---

**🎉 Aplicação pronta para deploy!**

Siga as instruções acima para fazer o deploy da aplicação no SharePoint. Todos os arquivos necessários estão incluídos nesta pasta.
