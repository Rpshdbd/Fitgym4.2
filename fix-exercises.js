const mysql = require('mysql2');

console.log('🔧 VERIFICANDO E CORRIGINDO EXERCÍCIOS...');
console.log('==========================================');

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
    
    // Verificar exercícios existentes
    connection.query('SELECT * FROM exercicios', (err, results) => {
        if (err) {
            console.error('❌ Erro ao buscar exercícios:', err.message);
            connection.end();
            return;
        }
        
        console.log(`📋 ${results.length} exercícios encontrados:`);
        results.forEach(exercicio => {
            console.log(`   ${exercicio.id}: ${exercicio.nome} - ${exercicio.musculo} (${exercicio.equipamento})`);
        });
        
        // Se não houver exercícios, inserir os padrões
        if (results.length === 0) {
            console.log('➕ Inserindo exercícios padrão...');
            inserirExerciciosPadrao();
        } else {
            connection.end();
            console.log('✅ Tabela de exercícios OK!');
        }
    });
});

function inserirExerciciosPadrao() {
    const exercicios = [
        ['Supino Reto', 'Peito', 'Banco'],
        ['Supino Inclinado', 'Peito', 'Banco Inclinado'],
        ['Crucifixo', 'Peito', 'Halteres'],
        ['Agachamento Livre', 'Pernas', 'Barra'],
        ['Leg Press', 'Pernas', 'Máquina'],
        ['Cadeira Extensora', 'Pernas', 'Máquina'],
        ['Remada Curvada', 'Costas', 'Barra'],
        ['Puxada Alta', 'Costas', 'Máquina'],
        ['Desenvolvimento', 'Ombros', 'Barra'],
        ['Elevação Lateral', 'Ombros', 'Halteres'],
        ['Rosca Direta', 'Bíceps', 'Barra'],
        ['Tríceps Pulley', 'Tríceps', 'Máquina'],
        ['Abdominal Crunch', 'Abdômen', 'Colchonete']
    ];
    
    let inseridos = 0;
    let erros = 0;
    
    exercicios.forEach(exercicio => {
        connection.query(
            'INSERT INTO exercicios (nome, musculo, equipamento) VALUES (?, ?, ?)',
            exercicio,
            (err) => {
                if (err) {
                    console.error(`❌ Erro ao inserir ${exercicio[0]}:`, err.message);
                    erros++;
                } else {
                    console.log(`✅ ${exercicio[0]} inserido`);
                    inseridos++;
                }
                
                if (inseridos + erros === exercicios.length) {
                    console.log(`\n🎉 RESULTADO: ${inseridos} exercícios inseridos, ${erros} erros`);
                    connection.end();
                }
            }
        );
    });
}