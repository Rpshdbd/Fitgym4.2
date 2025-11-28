const mysql = require('mysql2');

console.log('🔧 CORRIGINDO BANCO DE DADOS...');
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
    
    // Adicionar colunas faltantes
    const alteracoes = [
        "ALTER TABLE alunos ADD COLUMN plano VARCHAR(20) DEFAULT 'mensal'",
        "ALTER TABLE alunos ADD COLUMN status VARCHAR(20) DEFAULT 'ativo'"
    ];

    let alteracoesRealizadas = 0;

    alteracoes.forEach((sql, index) => {
        connection.query(sql, (err) => {
            if (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log(`✅ Coluna já existe: ${sql.split('ADD COLUMN ')[1]}`);
                } else {
                    console.error(`❌ Erro na alteração ${index + 1}:`, err.message);
                }
            } else {
                console.log(`✅ Alteração ${index + 1} realizada com sucesso!`);
            }
            
            alteracoesRealizadas++;
            
            if (alteracoesRealizadas === alteracoes.length) {
                verificarCorrecao();
            }
        });
    });
});

function verificarCorrecao() {
    console.log('\n🔍 Verificando estrutura corrigida...');
    
    connection.query('DESCRIBE alunos', (err, structure) => {
        if (err) {
            console.error('❌ Erro ao verificar estrutura:', err.message);
            connection.end();
            return;
        }
        
        console.log('\n📋 Estrutura final da tabela alunos:');
        structure.forEach(column => {
            console.log(`   ${column.Field} - ${column.Type} - ${column.Null}`);
        });
        
        // Testar inserção novamente
        testarInsercaoCorrigida();
    });
}

function testarInsercaoCorrigida() {
    console.log('\n🧪 Testando inserção após correção...');
    
    const alunoTeste = {
        nome: 'Aluno Teste Correção',
        email: 'teste_correcao@email.com',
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
            } else {
                console.log('✅✅✅ INSERÇÃO BEM-SUCEDIDA! ID:', results.insertId);
                console.log('🎉 PROBLEMA RESOLVIDO!');
                
                // Limpar o registro de teste
                connection.query('DELETE FROM alunos WHERE email = ?', ['teste_correcao@email.com'], () => {
                    console.log('🧹 Registro de teste removido.');
                });
            }
            
            connection.end();
            console.log('\n🚀 AGORA EXECUTE: node server.js');
        }
    );
}