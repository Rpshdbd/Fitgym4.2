const mysql = require('mysql2');

console.log('🐛 DEBUG - Testando conexão e estrutura do banco...');
console.log('==================================================');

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
    
    // Verificar tabela alunos
    connection.query('SHOW TABLES', (err, tables) => {
        if (err) {
            console.error('❌ Erro ao listar tabelas:', err.message);
            connection.end();
            return;
        }
        
        console.log('📊 Tabelas no banco:');
        tables.forEach(table => {
            console.log('   -', table.Tables_in_fitgym);
        });
        
        // Verificar estrutura da tabela alunos
        connection.query('DESCRIBE alunos', (err, structure) => {
            if (err) {
                console.error('❌ Erro ao verificar estrutura da tabela alunos:', err.message);
                console.log('💡 A tabela alunos não existe. Criando...');
                criarTabelaAlunos();
                return;
            }
            
            console.log('\n🔍 Estrutura da tabela alunos:');
            structure.forEach(column => {
                console.log(`   ${column.Field} - ${column.Type} - ${column.Null}`);
            });
            
            // Testar inserção
            testarInsercao();
        });
    });
});

function criarTabelaAlunos() {
    const sql = `
        CREATE TABLE alunos (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nome VARCHAR(100) NOT NULL,
            email VARCHAR(100) NOT NULL UNIQUE,
            telefone VARCHAR(20),
            senha VARCHAR(255) NOT NULL,
            plano VARCHAR(20) DEFAULT 'mensal',
            data_cadastro DATE,
            status VARCHAR(20) DEFAULT 'ativo',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
    `;
    
    connection.query(sql, (err) => {
        if (err) {
            console.error('❌ Erro ao criar tabela alunos:', err.message);
        } else {
            console.log('✅ Tabela alunos criada com sucesso!');
        }
        connection.end();
    });
}

function testarInsercao() {
    console.log('\n🧪 Testando inserção de aluno...');
    
    const alunoTeste = {
        nome: 'Aluno Teste',
        email: 'teste@email.com',
        telefone: '11999999999',
        senha: '123456',
        plano: 'mensal',
        data_cadastro: new Date().toISOString().split('T')[0]
    };
    
    connection.query(
        'INSERT INTO alunos SET ?',
        alunoTeste,
        (err, results) => {
            if (err) {
                console.error('❌ Erro na inserção teste:', err.message);
                console.error('💡 Detalhes:', err.sqlMessage);
            } else {
                console.log('✅ Inserção teste bem-sucedida! ID:', results.insertId);
                
                // Limpar o registro de teste
                connection.query('DELETE FROM alunos WHERE email = ?', ['teste@email.com'], () => {
                    console.log('🧹 Registro de teste removido.');
                });
            }
            
            connection.end();
            console.log('\n🎯 Para corrigir o problema:');
            console.log('1. Execute: node debug-db.js');
            console.log('2. Verifique se há erros na criação da tabela');
            console.log('3. Execute: node server.js');
        }
    );
}