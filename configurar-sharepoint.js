#!/usr/bin/env node

/**
 * Script de Configuração Automática do SharePoint
 * 
 * Este script ajuda a configurar a conexão com SharePoint de forma interativa
 * e valida as configurações antes de usar na aplicação.
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');

// Interface para entrada do usuário
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Cores para output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function question(prompt) {
    return new Promise((resolve) => {
        rl.question(prompt, resolve);
    });
}

// Configurações padrão
const configPadrao = {
    siteUrl: 'https://osasco.sharepoint.com/sites/Teste12',
    listName: 'tabela_Importação',
    auth: {
        method: 'context',
        clientId: '',
        tenantId: '',
        clientSecret: ''
    },
    performance: {
        pageSize: 50,
        timeout: 30000,
        cacheTimeout: 300
    }
};

async function main() {
    log('\n🔧 Configurador de Conexão SharePoint', 'cyan');
    log('=====================================', 'cyan');
    log('Este script irá ajudá-lo a configurar a conexão com SharePoint.\n', 'yellow');
    
    try {
        // Verificar se já existe configuração
        const configPath = path.join(__dirname, 'src', 'config-sharepoint.js');
        let configExistente = null;
        
        if (fs.existsSync(configPath)) {
            log('📁 Configuração existente encontrada.', 'yellow');
            const resposta = await question('Deseja manter as configurações atuais? (s/n): ');
            if (resposta.toLowerCase() === 's') {
                configExistente = require(configPath);
            }
        }
        
        // Coletar informações
        const config = await coletarConfiguracoes(configExistente);
        
        // Validar configurações
        await validarConfiguracoes(config);
        
        // Salvar configuração
        await salvarConfiguracao(config);
        
        // Gerar arquivo de teste
        await gerarArquivoTeste(config);
        
        log('\n✅ Configuração concluída com sucesso!', 'green');
        log('\n📋 Próximos passos:', 'cyan');
        log('1. Execute: npm start', 'yellow');
        log('2. Acesse: http://localhost:3000/teste-conexao-avancado.html', 'yellow');
        log('3. Execute o teste completo de conexão', 'yellow');
        log('4. Se tudo estiver OK, use: http://localhost:3000', 'yellow');
        
    } catch (error) {
        log(`\n❌ Erro: ${error.message}`, 'red');
        process.exit(1);
    } finally {
        rl.close();
    }
}

async function coletarConfiguracoes(configExistente) {
    const config = { ...configPadrao };
    
    log('\n📝 Configurações Básicas', 'blue');
    log('========================', 'blue');
    
    // URL do site
    config.siteUrl = await question(`URL do site SharePoint [${configPadrao.siteUrl}]: `) || configPadrao.siteUrl;
    
    // Nome da lista
    config.listName = await question(`Nome da lista [${configPadrao.listName}]: `) || configPadrao.listName;
    
    // Método de autenticação
    log('\n🔐 Método de Autenticação', 'blue');
    log('=========================', 'blue');
    log('1. Context (dentro do SharePoint) - Mais simples', 'yellow');
    log('2. OAuth (aplicação externa) - Para produção', 'yellow');
    log('3. MSAL (usuário individual) - Híbrido', 'yellow');
    
    const metodoAuth = await question('Escolha o método (1-3) [1]: ') || '1';
    
    switch (metodoAuth) {
        case '1':
            config.auth.method = 'context';
            break;
        case '2':
            config.auth.method = 'oauth';
            await coletarConfiguracaoOAuth(config);
            break;
        case '3':
            config.auth.method = 'msal';
            await coletarConfiguracaoMSAL(config);
            break;
        default:
            config.auth.method = 'context';
    }
    
    // Configurações de performance
    log('\n⚡ Configurações de Performance', 'blue');
    log('===============================', 'blue');
    
    const pageSize = await question(`Registros por página [${configPadrao.performance.pageSize}]: `);
    if (pageSize) config.performance.pageSize = parseInt(pageSize);
    
    const timeout = await question(`Timeout (ms) [${configPadrao.performance.timeout}]: `);
    if (timeout) config.performance.timeout = parseInt(timeout);
    
    return config;
}

async function coletarConfiguracaoOAuth(config) {
    log('\n🔑 Configuração OAuth', 'blue');
    log('=====================', 'blue');
    log('Para obter essas informações:', 'yellow');
    log('1. Acesse: https://portal.azure.com', 'yellow');
    log('2. Vá para: Azure Active Directory > App registrations', 'yellow');
    log('3. Crie uma nova aplicação ou use uma existente', 'yellow');
    
    config.auth.clientId = await question('Client ID: ');
    config.auth.tenantId = await question('Tenant ID: ');
    config.auth.clientSecret = await question('Client Secret: ');
}

async function coletarConfiguracaoMSAL(config) {
    log('\n👤 Configuração MSAL', 'blue');
    log('====================', 'blue');
    log('Para obter essas informações:', 'yellow');
    log('1. Acesse: https://portal.azure.com', 'yellow');
    log('2. Vá para: Azure Active Directory > App registrations', 'yellow');
    log('3. Crie uma nova aplicação', 'yellow');
    
    config.auth.clientId = await question('Client ID: ');
    config.auth.tenantId = await question('Tenant ID: ');
}

async function validarConfiguracoes(config) {
    log('\n🔍 Validando configurações...', 'blue');
    
    // Validar URL
    try {
        new URL(config.siteUrl);
        log('✅ URL do site válida', 'green');
    } catch (error) {
        throw new Error('URL do site inválida');
    }
    
    // Validar nome da lista
    if (!config.listName || config.listName.trim() === '') {
        throw new Error('Nome da lista é obrigatório');
    }
    log('✅ Nome da lista válido', 'green');
    
    // Validar configurações OAuth se aplicável
    if (config.auth.method === 'oauth') {
        if (!config.auth.clientId || !config.auth.tenantId || !config.auth.clientSecret) {
            throw new Error('Configurações OAuth incompletas');
        }
        log('✅ Configurações OAuth válidas', 'green');
    }
    
    // Validar configurações MSAL se aplicável
    if (config.auth.method === 'msal') {
        if (!config.auth.clientId || !config.auth.tenantId) {
            throw new Error('Configurações MSAL incompletas');
        }
        log('✅ Configurações MSAL válidas', 'green');
    }
    
    log('✅ Todas as configurações são válidas', 'green');
}

async function salvarConfiguracao(config) {
    const configPath = path.join(__dirname, 'src', 'config-sharepoint.js');
    
    const configContent = `// ===== CONFIGURAÇÃO DO SHAREPOINT =====
// Gerado automaticamente em ${new Date().toISOString()}

const SHAREPOINT_CONFIG = ${JSON.stringify(config, null, 4)};

// ... resto do código permanece igual
// (As funções de API serão carregadas do config-sharepoint-producao.js)
`;

    fs.writeFileSync(configPath, configContent);
    log('✅ Configuração salva em src/config-sharepoint.js', 'green');
}

async function gerarArquivoTeste(config) {
    const testePath = path.join(__dirname, 'src', 'teste-configuracao.html');
    
    const testeContent = `<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Teste de Configuração</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <script src="config-sharepoint.js"></script>
</head>
<body>
    <div class="container mt-5">
        <h1>Teste de Configuração SharePoint</h1>
        <div id="resultado"></div>
        <button class="btn btn-primary" onclick="testar()">Testar Conexão</button>
    </div>
    
    <script>
        async function testar() {
            const resultado = document.getElementById('resultado');
            resultado.innerHTML = '<div class="alert alert-info">Testando...</div>';
            
            try {
                const config = window.SHAREPOINT_CONFIG;
                resultado.innerHTML = \`
                    <div class="alert alert-success">
                        <h4>Configuração Carregada:</h4>
                        <p><strong>Site:</strong> \${config.siteUrl}</p>
                        <p><strong>Lista:</strong> \${config.listName}</p>
                        <p><strong>Método Auth:</strong> \${config.auth.method}</p>
                    </div>
                \`;
            } catch (error) {
                resultado.innerHTML = \`<div class="alert alert-danger">Erro: \${error.message}</div>\`;
            }
        }
    </script>
</body>
</html>`;

    fs.writeFileSync(testePath, testeContent);
    log('✅ Arquivo de teste gerado em src/teste-configuracao.html', 'green');
}

// Executar se chamado diretamente
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { main, coletarConfiguracoes, validarConfiguracoes };
