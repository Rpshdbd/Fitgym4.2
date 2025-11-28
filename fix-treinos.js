const mysql = require('mysql2');

console.log('🔧 CORRIGINDO TABELA TREINOS...');
console.log('================================');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'fitgym'
});

connection.connect((err) => {
    if (err) {
        console.error('❌ ERRO NA CONEXÃO:', err.message);
        process.exit(1);
    }

    console.log('✅ Conectado ao MySQL!');
    
    // Verificar estrutura da tabela treinos
    connection.query('DESCRIBE treinos', (err, structure) => {
        if (err) {
            console.error('❌ Erro ao verificar estrutura:', err.message);
            connection.end();
            return;
        }
        
        console.log('📋 Estrutura atual da tabela treinos:');
        structure.forEach(column => {
            console.log(`   ${column.Field} - ${column.Type}`);
        });
        
        // Adicionar coluna data_criacao se não existir
        const hasDataCriacao = structure.some(col => col.Field === 'data_criacao');
        const hasCreatedAt = structure.some(col => col.Field === 'created_at');
        
        if (!hasDataCriacao && !hasCreatedAt) {
            console.log('➕ Adicionando coluna created_at...');
            connection.query('ALTER TABLE treinos ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP', (err) => {
                if (err) {
                    console.error('❌ Erro ao adicionar coluna:', err.message);
                } else {
                    console.log('✅ Coluna created_at adicionada com sucesso!');
                }
                connection.end();
                console.log('🚀 PROBLEMA RESOLVIDO! Execute: node server.js');
            });
        } else if (hasCreatedAt) {
            console.log('✅ Coluna created_at já existe!');
            connection.end();
            console.log('🚀 PROBLEMA RESOLVIDO! Execute: node server.js');
        } else {
            console.log('✅ Coluna data_criacao já existe!');
            connection.end();
        }
    });
});