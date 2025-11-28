const mysql = require('mysql2');

console.log('🔧 CORRIGINDO COLUNA nome_treino NA TABELA TREINOS...');
console.log('===================================================');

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
        
        // Verificar se a coluna nome_treino existe
        const hasNomeTreino = structure.some(col => col.Field === 'nome_treino');
        
        if (!hasNomeTreino) {
            console.log('➕ Adicionando coluna nome_treino...');
            connection.query('ALTER TABLE treinos ADD COLUMN nome_treino VARCHAR(100)', (err) => {
                if (err) {
                    console.error('❌ Erro ao adicionar coluna nome_treino:', err.message);
                } else {
                    console.log('✅ Coluna nome_treino adicionada com sucesso!');
                    
                    // Verificar se há dados antigos para migrar
                    connection.query('SELECT id, nome FROM treinos', (err, treinos) => {
                        if (err) {
                            console.error('❌ Erro ao buscar treinos:', err.message);
                            connection.end();
                            return;
                        }
                        
                        if (treinos.length > 0) {
                            console.log(`🔄 Migrando ${treinos.length} treinos existentes...`);
                            let migrados = 0;
                            
                            treinos.forEach(treino => {
                                // Se a coluna 'nome' existe, migrar para 'nome_treino'
                                if (treino.nome) {
                                    connection.query(
                                        'UPDATE treinos SET nome_treino = ? WHERE id = ?',
                                        [treino.nome, treino.id],
                                        (err) => {
                                            if (err) {
                                                console.error(`❌ Erro ao migrar treino ${treino.id}:`, err.message);
                                            } else {
                                                migrados++;
                                            }
                                            
                                            if (migrados === treinos.length) {
                                                console.log(`✅ ${migrados} treinos migrados com sucesso!`);
                                                connection.end();
                                                console.log('🚀 PROBLEMA RESOLVIDO! Execute: node server.js');
                                            }
                                        }
                                    );
                                } else {
                                    migrados++;
                                    if (migrados === treinos.length) {
                                        console.log(`✅ ${migrados} treinos migrados com sucesso!`);
                                        connection.end();
                                        console.log('🚀 PROBLEMA RESOLVIDO! Execute: node server.js');
                                    }
                                }
                            });
                        } else {
                            connection.end();
                            console.log('🚀 PROBLEMA RESOLVIDO! Execute: node server.js');
                        }
                    });
                }
            });
        } else {
            console.log('✅ Coluna nome_treino já existe!');
            connection.end();
            console.log('🚀 PROBLEMA RESOLVIDO! Execute: node server.js');
        }
    });
});