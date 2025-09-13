# 🧪 Guia de Teste - Conexão SharePoint

## 🚀 **Como Testar a Conexão**

### **Passo 1: Abrir SharePoint**
1. Abra uma nova aba no navegador
2. Acesse: `https://osasco.sharepoint.com/sites/Teste12`
3. **Faça login** se necessário
4. **Confirme que consegue ver a lista** `tabela_Importação`

### **Passo 2: Testar a Aplicação**
1. Mantenha a aba do SharePoint aberta
2. Volte para a aba da aplicação: `http://127.0.0.1:3000/teste-sharepoint.html`
3. Clique em **"🔍 Testar Conexão com SharePoint"**

## ✅ **O que o Teste Vai Verificar**

### **Teste 1: Lista Existe**
- ✅ Conecta ao SharePoint
- ✅ Verifica se a lista `tabela_Importação` existe
- ✅ Mostra ID e nome da lista

### **Teste 2: Carregamento de Dados**
- ✅ Tenta carregar 3 registros da lista
- ✅ Verifica permissões de leitura
- ✅ Mostra quantos registros foram encontrados

### **Teste 3: Estrutura da Lista**
- ✅ Lista todas as colunas encontradas
- ✅ Compara com o mapeamento configurado
- ✅ Identifica colunas não mapeadas

### **Teste 4: Exemplo de Dados**
- ✅ Mostra o primeiro registro como exemplo
- ✅ Confirma que os dados estão sendo carregados corretamente

## 🔧 **Possíveis Problemas e Soluções**

### **❌ Erro 401 - Não Autorizado**
**Solução:**
1. Abra o SharePoint em outra aba
2. Faça login completo
3. Teste novamente

### **❌ Erro 404 - Lista Não Encontrada**
**Solução:**
1. Verifique se o nome da lista está correto
2. Confirme que você tem acesso à lista
3. Verifique a URL do site

### **❌ Erro de CORS**
**Solução:**
1. Use o mesmo navegador onde está logado no SharePoint
2. Mantenha a aba do SharePoint aberta
3. Não use modo incógnito

### **❌ "Failed to fetch"**
**Solução:**
1. Verifique sua conexão com a internet
2. Confirme que o SharePoint está acessível
3. Tente recarregar a página

## 🎯 **Resultado Esperado**

Se tudo estiver funcionando, você verá:

```
✅ Lista encontrada: "tabela_Importação" (ID: xxx)
✅ 3 registros carregados
✅ X colunas encontradas
📋 Colunas principais: Nome, CPF/CNPJ, Endereço...
✅ X colunas mapeadas corretamente
🎉 Teste concluído com sucesso! A conexão está funcionando.
```

## 📞 **Se Ainda Não Funcionar**

1. **Verifique o Console do Navegador:**
   - Pressione F12
   - Vá na aba "Console"
   - Procure por erros em vermelho

2. **Teste Manual:**
   - Acesse diretamente: `https://osasco.sharepoint.com/sites/Teste12/_api/web/lists/getbytitle('tabela_Importação')/items`
   - Deve retornar dados JSON

3. **Verifique Permissões:**
   - Confirme que você tem acesso de leitura na lista
   - Teste com outro usuário se necessário

---

**💡 Dica:** Mantenha sempre o SharePoint aberto em uma aba enquanto testa a aplicação!

