// =========================================
// FITGYM - Sistema Completo com API
// =========================================

const API_URL = "http://localhost:3000/api";

/* =============================
   LOGIN DO GESTOR
============================= */
async function loginGestor() {
    const email = document.getElementById("login-email").value;
    const senha = document.getElementById("login-senha").value;

    if (!email || !senha) {
        alert("Preencha todos os campos!");
        return;
    }

    try {
        console.log('🔐 Tentando login com:', email);
        
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha })
        });

        console.log('📡 Status da resposta:', response.status);
        
        // Verificar se a resposta é JSON válido
        const text = await response.text();
        console.log('📄 Resposta do servidor:', text);
        
        let data;
        try {
            data = JSON.parse(text);
        } catch (parseError) {
            console.error('❌ Erro ao parsear JSON:', parseError);
            alert("Resposta inválida do servidor");
            return;
        }

        if (!response.ok) {
            alert(data.message || "Erro no login!");
            return;
        }

        console.log('✅ Login bem-sucedido:', data);
        localStorage.setItem('gestorLogado', JSON.stringify(data.gestor));
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("app").style.display = "block";
        
        await carregarDadosIniciais();
        
    } catch (error) {
        console.error('❌ Erro no login:', error);
        alert("Erro ao conectar com o servidor. Verifique se o servidor está rodando na porta 3000.");
    }
}

/* =============================
   CADASTRAR GESTOR
============================= */
async function registerGestor() {
    const nome = document.getElementById("gestor-nome").value;
    const email = document.getElementById("gestor-email").value;
    const senha = document.getElementById("gestor-senha").value;

    if (!nome || !email || !senha) {
        alert("Preencha todos os campos!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cadastrarGestor`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, email, senha })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Erro ao cadastrar!");
            return;
        }

        alert("Gestor cadastrado com sucesso!");
        backToLogin();
    } catch (error) {
        console.error('Erro ao cadastrar:', error);
        alert("Erro ao conectar com o servidor");
    }
}

/* =============================
   PLANOS DE ASSINATURA
============================= */
function selecionarPlano(plano) {
    // Remover seleção de todos os planos
    document.querySelectorAll('.plano-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    // Selecionar plano clicado
    event.currentTarget.classList.add('selected');
    
    // Armazenar plano selecionado
    document.getElementById('plano-selecionado').value = plano;
}

/* =============================
   CADASTRAR ALUNO COM PLANO
============================= */
async function registerStudent() {
    const nome = document.getElementById("r-name").value;
    const telefone = document.getElementById("r-phone").value;
    const email = document.getElementById("r-email").value;
    const senha = document.getElementById("r-pass").value;
    const plano = document.getElementById("plano-selecionado").value;

    if (!nome || !telefone || !email || !senha || !plano) {
        alert("Preencha todos os campos e selecione um plano!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/alunos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, email, telefone, senha, plano })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Erro ao cadastrar aluno!");
            return;
        }

        // Mostrar mensagem de sucesso
        const messageDiv = document.getElementById("register-message");
        messageDiv.innerHTML = `<div class="success">${data.message}</div>`;
        
        // Limpar formulário
        document.getElementById("r-name").value = "";
        document.getElementById("r-phone").value = "";
        document.getElementById("r-email").value = "";
        document.getElementById("r-pass").value = "";
        document.querySelectorAll('.plano-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Recarregar dados
        await carregarAlunos();
        await atualizarEstatisticas();
        
        // Limpar mensagem após 3 segundos
        setTimeout(() => {
            messageDiv.innerHTML = "";
        }, 3000);
        
    } catch (error) {
        console.error('Erro ao cadastrar aluno:', error);
        alert("Erro ao conectar com o servidor");
    }
}

/* =============================
   PERFIL DO ALUNO
============================= */
async function carregarPerfilAluno() {
    try {
        // Em uma implementação real, você teria autenticação do aluno
        // Por enquanto, vamos carregar o primeiro aluno como exemplo
        const response = await fetch(`${API_URL}/alunos`);
        const alunos = await response.json();
        
        if (alunos.length > 0) {
            const aluno = alunos[0]; // Primeiro aluno como exemplo
            
            document.getElementById("perfil-nome").value = aluno.nome;
            document.getElementById("perfil-email").value = aluno.email;
            document.getElementById("perfil-telefone").value = aluno.telefone || '';
            
            // Carregar plano
            const planoNome = aluno.plano || 'mensal';
            document.getElementById("plano-nome").textContent = planoNome.charAt(0).toUpperCase() + planoNome.slice(1);
            
            // Valores dos planos
            const valores = {
                'mensal': 'R$ 89,90',
                'trimestral': 'R$ 239,70', 
                'anual': 'R$ 899,00'
            };
            document.getElementById("plano-valor").textContent = valores[planoNome] || 'R$ 89,90';
            
            await carregarMeusTreinos(aluno.id);
            await carregarMeusAcessos(aluno.id);
        }
    } catch (error) {
        console.error('Erro ao carregar perfil:', error);
    }
}

async function carregarMeusTreinos(alunoId) {
    try {
        const response = await fetch(`${API_URL}/treinos`);
        const treinos = await response.json();
        
        const meusTreinos = treinos.filter(t => t.aluno_id == alunoId);
        const container = document.getElementById("meus-treinos");
        
        if (meusTreinos.length === 0) {
            container.innerHTML = '<p class="muted">Nenhum treino encontrado</p>';
        } else {
            container.innerHTML = '';
            meusTreinos.forEach(treino => {
                const item = document.createElement("div");
                item.className = "treino-item";
                item.style.padding = "10px";
                item.style.marginBottom = "8px";
                
                item.innerHTML = `
                    <strong>${treino.nome_treino}</strong>
                    <div style="font-size:12px; color: var(--muted);">
                        ${treino.exercicios ? treino.exercicios.length + ' exercícios' : 'Sem exercícios'}
                    </div>
                `;
                container.appendChild(item);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar treinos:', error);
    }
}

async function carregarMeusAcessos(alunoId) {
    try {
        const response = await fetch(`${API_URL}/acessos`);
        const acessos = await response.json();
        
        const meusAcessos = acessos.filter(a => a.aluno_id == alunoId).slice(0, 5);
        const container = document.getElementById("meus-acessos");
        
        if (meusAcessos.length === 0) {
            container.innerHTML = '<p class="muted">Nenhum acesso registrado</p>';
        } else {
            container.innerHTML = '';
            meusAcessos.forEach(acesso => {
                const item = document.createElement("div");
                item.className = `acesso-item acesso-${acesso.tipo}`;
                item.style.padding = "8px";
                item.style.marginBottom = "6px";
                
                const tipoTexto = acesso.tipo === 'entrada' ? 'ENTRADA' : 'SAÍDA';
                
                item.innerHTML = `
                    <div style="font-size:12px;">
                        <strong>${tipoTexto}</strong> - 
                        ${new Date(acesso.data_acesso).toLocaleString('pt-BR')}
                    </div>
                `;
                container.appendChild(item);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar acessos:', error);
    }
}

async function atualizarPerfil() {
    // Implementar atualização do perfil
    alert("Funcionalidade de atualização em desenvolvimento!");
}

/* =============================
   PAGAMENTOS
============================= */
async function carregarPagamentos() {
    try {
        // Carregar alunos para o select
        const responseAlunos = await fetch(`${API_URL}/alunos`);
        const alunos = await responseAlunos.json();
        
        const selectAluno = document.getElementById("pagamento-aluno");
        selectAluno.innerHTML = '<option value="">Selecione um aluno</option>';
        alunos.forEach(aluno => {
            const option = document.createElement("option");
            option.value = aluno.id;
            option.textContent = aluno.nome;
            selectAluno.appendChild(option);
        });
        
        // Carregar histórico (em uma implementação real, teria uma tabela de pagamentos)
        await carregarHistoricoPagamentos();
        
    } catch (error) {
        console.error('Erro ao carregar pagamentos:', error);
    }
}

async function carregarHistoricoPagamentos() {
    // Placeholder - em implementação real, buscar da API
    const container = document.getElementById("historico-pagamentos");
    container.innerHTML = `
        <div class="acesso-item">
            <div class="acesso-info">
                <div>
                    <div class="acesso-aluno">João Silva</div>
                    <div class="acesso-data">Mensal - Pago em: 15/12/2024</div>
                </div>
                <span class="acesso-tipo tipo-entrada">R$ 89,90</span>
            </div>
        </div>
        <div class="acesso-item">
            <div class="acesso-info">
                <div>
                    <div class="acesso-aluno">Maria Santos</div>
                    <div class="acesso-data">Trimestral - Pago em: 10/12/2024</div>
                </div>
                <span class="acesso-tipo tipo-entrada">R$ 239,70</span>
            </div>
        </div>
    `;
}

async function registrarPagamento() {
    const alunoId = document.getElementById("pagamento-aluno").value;
    const plano = document.getElementById("pagamento-plano").value;
    const data = document.getElementById("pagamento-data").value;
    const valor = document.getElementById("pagamento-valor").value;
    
    if (!alunoId || !data || !valor) {
        alert("Preencha todos os campos!");
        return;
    }
    
    try {
        // Em implementação real, enviar para API
        alert(`Pagamento registrado com sucesso!\nAluno: ${alunoId}\nPlano: ${plano}\nValor: R$ ${valor}\nData: ${data}`);
        
        // Limpar formulário
        document.getElementById("pagamento-data").value = "";
        document.getElementById("pagamento-valor").value = "";
        
        await carregarHistoricoPagamentos();
        
    } catch (error) {
        console.error('Erro ao registrar pagamento:', error);
        alert("Erro ao registrar pagamento");
    }
}

/* =============================
   ATUALIZAR FUNÇÃO OPEN SECTION
============================= */
function openSection(sectionName) {
    // Esconder todas as seções
    document.querySelectorAll('[id^="section-"]').forEach(section => {
        section.style.display = "none";
    });
    
    // Remover active de todos os botões
    document.querySelectorAll('.nav button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Mostrar seção selecionada
    document.getElementById(`section-${sectionName}`).style.display = "block";
    document.getElementById(`nav-${sectionName}`).classList.add('active');
    
    // Carregar dados específicos da seção
    switch(sectionName) {
        case 'home':
            carregarAlunos();
            break;
        case 'admin':
            carregarAlunos();
            break;
        case 'workout':
            carregarExercicios();
            carregarTreinos();
            break;
        case 'equipamentos':
            carregarEquipamentos();
            break;
        case 'catraca':
            carregarAcessos();
            break;
        case 'perfil':
            carregarPerfilAluno();
            break;
        case 'pagamentos':
            carregarPagamentos();
            break;
    }
}
/* =============================
   CARREGAR DADOS INICIAIS
============================= */
async function carregarDadosIniciais() {
    await Promise.all([
        carregarAlunos(),
        carregarExercicios(),
        carregarTreinos(),
        carregarEquipamentos(),
        atualizarEstatisticas()
    ]);
}

/* =============================
   CARREGAR LISTA DE ALUNOS
============================= */
async function carregarAlunos() {
    try {
        const response = await fetch(`${API_URL}/alunos`);
        if (!response.ok) throw new Error('Erro ao carregar alunos');
        
        const alunos = await response.json();
        const lista = document.getElementById("students-list");
        const admLista = document.getElementById("adm-students");
        const selectAluno = document.getElementById("w-student");
        const selectCatraca = document.getElementById("catraca-aluno");

        // Atualizar lista principal
        if (lista) {
            if (alunos.length === 0) {
                lista.innerHTML = '<p class="muted">Nenhum aluno cadastrado</p>';
            } else {
                lista.innerHTML = '';
                alunos.forEach(aluno => {
                    const item = document.createElement("div");
                    item.className = "aluno-item";
                    item.innerHTML = `
                        <p><strong>${aluno.nome}</strong></p>
                        <p>${aluno.email} | ${aluno.telefone || 'Sem telefone'}</p>
                        <p><small>Plano: ${aluno.plano || 'Não definido'} | Cadastrado em: ${aluno.data_cadastro || 'Data não informada'}</small></p>
                    `;
                    lista.appendChild(item);
                });
            }
        }

        // Atualizar lista administrativa
        if (admLista) {
            if (alunos.length === 0) {
                admLista.innerHTML = '<p class="muted">Nenhum aluno cadastrado</p>';
            } else {
                admLista.innerHTML = '';
                alunos.forEach(aluno => {
                    const item = document.createElement("div");
                    item.className = "aluno-item";
                    item.innerHTML = `
                        <p><strong>${aluno.nome}</strong></p>
                        <p>${aluno.email} | ${aluno.telefone || 'Sem telefone'}</p>
                        <p><small>Plano: ${aluno.plano || 'Não definido'}</small></p>
                        <button class="btn small" onclick="editarAluno(${aluno.id})">Editar</button>
                        <button class="btn small" onclick="excluirAluno(${aluno.id})" style="background: #ff4444;">Excluir</button>
                    `;
                    admLista.appendChild(item);
                });
            }
        }

        // Atualizar select de alunos para treinos
        if (selectAluno) {
            selectAluno.innerHTML = '<option value="">Selecione um aluno</option>';
            alunos.forEach(aluno => {
                const option = document.createElement("option");
                option.value = aluno.id;
                option.textContent = aluno.nome;
                selectAluno.appendChild(option);
            });
        }

        // Atualizar select de alunos para catraca
        if (selectCatraca) {
            selectCatraca.innerHTML = '<option value="">Selecione um aluno</option>';
            alunos.forEach(aluno => {
                const option = document.createElement("option");
                option.value = aluno.id;
                option.textContent = aluno.nome;
                selectCatraca.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar alunos:', error);
        const lista = document.getElementById("students-list");
        if (lista) {
            lista.innerHTML = '<div class="error">Erro ao carregar alunos</div>';
        }
    }
}

/* =============================
   CARREGAR EXERCÍCIOS - MELHORADO
============================= */
async function carregarExercicios() {
    try {
        console.log('🔄 Carregando exercícios...');
        const response = await fetch(`${API_URL}/exercicios`);
        if (!response.ok) throw new Error('Erro ao carregar exercícios');
        
        const exercicios = await response.json();
        const exerciseList = document.getElementById("exercise-list");
        
        if (!exerciseList) return;
        
        console.log(`✅ ${exercicios.length} exercícios carregados`);
        
        if (exercicios.length === 0) {
            exerciseList.innerHTML = '<p class="muted">Nenhum exercício cadastrado</p>';
        } else {
            exerciseList.innerHTML = '';
            exercicios.forEach(exercicio => {
                const item = document.createElement("div");
                item.className = "exercise-item";
                item.setAttribute('data-exercicio-id', exercicio.id);
                item.setAttribute('data-exercicio-nome', exercicio.nome);
                item.setAttribute('data-exercicio-musculo', exercicio.musculo);
                
                item.innerHTML = `
                    <h4>${exercicio.nome}</h4>
                    <p><strong>Músculo:</strong> ${exercicio.musculo}</p>
                    <p><strong>Equipamento:</strong> ${exercicio.equipamento}</p>
                    <small>ID: ${exercicio.id}</small>
                `;
                item.onclick = function() {
                    this.classList.toggle('selected');
                    console.log(`🎯 Exercício ${this.classList.contains('selected') ? 'selecionado' : 'desselecionado'}: ${exercicio.nome} (ID: ${exercicio.id})`);
                };
                exerciseList.appendChild(item);
            });
        }
    } catch (error) {
        console.error('❌ Erro ao carregar exercícios:', error);
        const exerciseList = document.getElementById("exercise-list");
        if (exerciseList) {
            exerciseList.innerHTML = '<div class="error">Erro ao carregar exercícios</div>';
        }
    }
}
/* =============================
   CRIAR TREINO - CORRIGIDO
============================= */
async function createWorkout() {
    const alunoId = document.getElementById("w-student").value;
    const nomeTreino = document.getElementById("w-name").value;
    const exerciciosSelecionados = document.querySelectorAll('.exercise-item.selected');
    
    console.log('💪 Dados do treino:', {
        alunoId,
        nomeTreino,
        exerciciosSelecionados: exerciciosSelecionados.length
    });
    
    if (!alunoId || !nomeTreino) {
        alert("Selecione um aluno e digite o nome do treino!");
        return;
    }
    
    if (exerciciosSelecionados.length === 0) {
        alert("Selecione pelo menos um exercício!");
        return;
    }
    
    try {
        // Primeiro carregar todos os exercícios para mapear corretamente
        console.log('🔄 Carregando exercícios do banco...');
        const responseExercicios = await fetch(`${API_URL}/exercicios`);
        const todosExercicios = await responseExercicios.json();
        
        console.log('📋 Exercícios disponíveis:', todosExercicios.length);
        
        // Obter IDs dos exercícios selecionados CORRETAMENTE
        const exerciciosData = [];
        let exerciciosMapeados = 0;
        
        exerciciosSelecionados.forEach(item => {
            const nomeExercicio = item.querySelector('h4').textContent.trim();
            const musculoExercicio = item.querySelector('p strong').nextSibling.textContent.trim();
            
            console.log(`🔍 Procurando exercício: "${nomeExercicio}" - ${musculoExercicio}`);
            
            // Encontrar o exercício correspondente no banco
            const exercicioEncontrado = todosExercicios.find(e => 
                e.nome.trim() === nomeExercicio && 
                e.musculo.trim() === musculoExercicio
            );
            
            if (exercicioEncontrado) {
                exerciciosData.push({
                    id: exercicioEncontrado.id,
                    series: 3,
                    repeticoes: '8-12'
                });
                exerciciosMapeados++;
                console.log(`✅ Exercício mapeado: ${nomeExercicio} (ID: ${exercicioEncontrado.id})`);
            } else {
                console.log(`❌ Exercício não encontrado no banco: ${nomeExercicio}`);
            }
        });
        
        if (exerciciosData.length === 0) {
            alert("Nenhum exercício válido foi encontrado. Recarregue a página e tente novamente.");
            return;
        }
        
        console.log('📤 Exercícios para enviar:', exerciciosData);

        const treinoData = {
            aluno_id: parseInt(alunoId),
            nome: nomeTreino,
            exercicios: exerciciosData
        };

        console.log('🚀 Enviando dados do treino para API...');
        
        const response = await fetch(`${API_URL}/treinos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(treinoData)
        });

        const data = await response.json();
        console.log('📄 Resposta da API:', data);

        if (!response.ok) {
            const errorMsg = data.message || `Erro ${response.status} ao criar treino!`;
            alert(errorMsg);
            return;
        }

        if (!data.success) {
            alert(data.message || "Erro ao criar treino!");
            return;
        }

        alert("✅ Treino criado com sucesso!");
        
        // Limpar formulário
        document.getElementById("w-name").value = "";
        document.querySelectorAll('.exercise-item.selected').forEach(item => {
            item.classList.remove('selected');
        });
        
        // Recarregar dados
        await carregarTreinos();
        await atualizarEstatisticas();
        
    } catch (error) {
        console.error('❌ Erro ao criar treino:', error);
        alert("Erro de conexão com o servidor. Verifique o console para mais detalhes.");
    }
}
/* =============================
   CARREGAR TREINOS
============================= */
async function carregarTreinos() {
    try {
        const response = await fetch(`${API_URL}/treinos`);
        if (!response.ok) throw new Error('Erro ao carregar treinos');
        
        const treinos = await response.json();
        const workoutsList = document.getElementById("workouts-list");
        
        if (!workoutsList) return;
        
        if (treinos.length === 0) {
            workoutsList.innerHTML = '<p class="muted">Nenhum treino criado</p>';
        } else {
            workoutsList.innerHTML = '';
            treinos.forEach(treino => {
                const item = document.createElement("div");
                item.className = "treino-item";
                
                let exerciciosHTML = "";
                if (treino.exercicios && treino.exercicios.length > 0) {
                    treino.exercicios.forEach(exercicio => {
                        exerciciosHTML += `
                            <div class="exercise-in-treino">
                                <strong>${exercicio.nome}</strong> - ${exercicio.musculo} (${exercicio.equipamento})
                            </div>
                        `;
                    });
                } else {
                    exerciciosHTML = '<p class="muted">Nenhum exercício neste treino</p>';
                }
                
                item.innerHTML = `
                    <h4>${treino.nome} - ${treino.aluno_nome}</h4>
                    <p><small>Criado em: ${treino.data_criacao || treino.created_at}</small></p>
                    <div class="exercises-list">
                        ${exerciciosHTML}
                    </div>
                    <button class="btn small" onclick="excluirTreino(${treino.id})" style="background: #ff4444; margin-top: 10px;">Excluir Treino</button>
                `;
                workoutsList.appendChild(item);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar treinos:', error);
        const workoutsList = document.getElementById("workouts-list");
        if (workoutsList) {
            workoutsList.innerHTML = '<div class="error">Erro ao carregar treinos</div>';
        }
    }
}

/* =============================
   EQUIPAMENTOS
============================= */
async function carregarEquipamentos() {
    try {
        const response = await fetch(`${API_URL}/equipamentos`);
        if (!response.ok) throw new Error('Erro ao carregar equipamentos');
        
        const equipamentos = await response.json();
        const equipamentosList = document.getElementById("equipamentos-list");
        
        if (!equipamentosList) return;
        
        if (equipamentos.length === 0) {
            equipamentosList.innerHTML = '<p class="muted">Nenhum equipamento cadastrado</p>';
        } else {
            equipamentosList.innerHTML = '';
            equipamentos.forEach(equipamento => {
                const item = document.createElement("div");
                item.className = "equipamento-item";
                
                const statusClass = `status-${equipamento.status}`;
                const statusText = equipamento.status === 'ativo' ? 'Ativo' :
                                equipamento.status === 'manutencao' ? 'Em Manutenção' : 'Inativo';
                
                item.innerHTML = `
                    <div>
                        <strong>${equipamento.nome}</strong>
                        <p style="margin:5px 0; font-size:14px;">Local: ${equipamento.localizacao}</p>
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                    <div>
                        <button class="btn small" onclick="editarEquipamento(${equipamento.id})">Editar</button>
                        <button class="btn small" onclick="excluirEquipamento(${equipamento.id})" style="background: #ff4444;">Excluir</button>
                    </div>
                `;
                equipamentosList.appendChild(item);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar equipamentos:', error);
        const equipamentosList = document.getElementById("equipamentos-list");
        if (equipamentosList) {
            equipamentosList.innerHTML = '<div class="error">Erro ao carregar equipamentos</div>';
        }
    }
}

async function addEquipamento() {
    const nome = document.getElementById("eq-nome").value;
    const status = document.getElementById("eq-status").value;
    const localizacao = document.getElementById("eq-local").value;
    
    if (!nome || !localizacao) {
        alert("Preencha todos os campos!");
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/equipamentos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, status, localizacao })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Erro ao adicionar equipamento!");
            return;
        }

        alert("Equipamento adicionado com sucesso!");
        
        document.getElementById("eq-nome").value = "";
        document.getElementById("eq-local").value = "";
        
        await carregarEquipamentos();
        await atualizarEstatisticas();
        
    } catch (error) {
        console.error('Erro ao adicionar equipamento:', error);
        alert("Erro ao conectar com o servidor");
    }
}

/* =============================
   SISTEMA DE CATRACA
============================= */
async function carregarAcessos() {
    try {
        const response = await fetch(`${API_URL}/acessos`);
        if (!response.ok) throw new Error('Erro ao carregar acessos');
        
        const acessos = await response.json();
        const listaAcessos = document.getElementById("lista-acessos");
        
        if (!listaAcessos) return;
        
        if (acessos.length === 0) {
            listaAcessos.innerHTML = '<p class="muted">Nenhum acesso registrado</p>';
        } else {
            listaAcessos.innerHTML = '';
            acessos.forEach(acesso => {
                const item = document.createElement("div");
                item.className = `acesso-item acesso-${acesso.tipo}`;
                
                const tipoClass = acesso.tipo === 'entrada' ? 'tipo-entrada' : 'tipo-saida';
                const tipoTexto = acesso.tipo === 'entrada' ? 'ENTRADA' : 'SAÍDA';
                
                item.innerHTML = `
                    <div class="acesso-info">
                        <div>
                            <div class="acesso-aluno">${acesso.aluno_nome}</div>
                            <div class="acesso-data">${new Date(acesso.data_acesso).toLocaleString('pt-BR')}</div>
                        </div>
                        <span class="acesso-tipo ${tipoClass}">${tipoTexto}</span>
                    </div>
                `;
                listaAcessos.appendChild(item);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar acessos:', error);
        const listaAcessos = document.getElementById("lista-acessos");
        if (listaAcessos) {
            listaAcessos.innerHTML = '<div class="error">Erro ao carregar acessos</div>';
        }
    }
}

async function registrarAcesso(tipo) {
    const alunoId = document.getElementById("catraca-aluno").value;
    
    if (!alunoId) {
        alert("Selecione um aluno!");
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/acessos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ aluno_id: parseInt(alunoId), tipo })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Erro ao registrar acesso!");
            return;
        }

        alert(`Acesso de ${tipo} registrado com sucesso!`);
        await carregarAcessos();
        
    } catch (error) {
        console.error('Erro ao registrar acesso:', error);
        alert("Erro ao conectar com o servidor");
    }
}

/* =============================
   ATUALIZAR ESTATÍSTICAS
============================= */
async function atualizarEstatisticas() {
    try {
        const response = await fetch(`${API_URL}/estatisticas`);
        if (!response.ok) throw new Error('Erro ao carregar estatísticas');
        
        const estatisticas = await response.json();
        
        document.getElementById('total-alunos').textContent = estatisticas.totalAlunos;
        document.getElementById('total-treinos').textContent = estatisticas.totalTreinos;
        document.getElementById('total-equipamentos').textContent = estatisticas.totalEquipamentos;
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
        // Não mostrar erro para o usuário, apenas manter os valores atuais
    }
}

/* =============================
   FUNÇÕES DE NAVEGAÇÃO
============================= */
function openRegisterGestor() {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("registerGestorPage").style.display = "block";
}

function backToLogin() {
    document.getElementById("registerGestorPage").style.display = "none";
    document.getElementById("loginPage").style.display = "block";
}

function openSection(sectionName) {
    // Esconder todas as seções
    document.querySelectorAll('[id^="section-"]').forEach(section => {
        section.style.display = "none";
    });
    
    // Remover active de todos os botões
    document.querySelectorAll('.nav button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Mostrar seção selecionada
    document.getElementById(`section-${sectionName}`).style.display = "block";
    document.getElementById(`nav-${sectionName}`).classList.add('active');
    
    // Carregar dados específicos da seção
    if (sectionName === 'admin') {
        carregarAlunos();
    } else if (sectionName === 'workout') {
        carregarExercicios();
        carregarTreinos();
    } else if (sectionName === 'equipamentos') {
        carregarEquipamentos();
    } else if (sectionName === 'catraca') {
        carregarAcessos();
    }
}

/* =============================
   FUNÇÕES ADMINISTRATIVAS
============================= */
async function editarAluno(id) {
    alert(`Editar aluno ID: ${id} - Funcionalidade em desenvolvimento`);
}

async function excluirAluno(id) {
    if (confirm("Tem certeza que deseja excluir este aluno?")) {
        try {
            const response = await fetch(`${API_URL}/alunos/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Erro ao excluir aluno!");
                return;
            }

            alert("Aluno excluído com sucesso!");
            await carregarAlunos();
            await atualizarEstatisticas();
        } catch (error) {
            console.error('Erro ao excluir aluno:', error);
            alert("Erro ao conectar com o servidor");
        }
    }
}

async function excluirTreino(id) {
    if (confirm("Tem certeza que deseja excluir este treino?")) {
        try {
            const response = await fetch(`${API_URL}/treinos/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Erro ao excluir treino!");
                return;
            }

            alert("Treino excluído com sucesso!");
            await carregarTreinos();
            await atualizarEstatisticas();
        } catch (error) {
            console.error('Erro ao excluir treino:', error);
            alert("Erro ao conectar com o servidor");
        }
    }
}

function editarEquipamento(id) {
    alert(`Editar equipamento ID: ${id} - Funcionalidade em desenvolvimento`);
}

async function excluirEquipamento(id) {
    if (confirm("Tem certeza que deseja excluir este equipamento?")) {
        try {
            const response = await fetch(`${API_URL}/equipamentos/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Erro ao excluir equipamento!");
                return;
            }

            alert("Equipamento excluído com sucesso!");
            await carregarEquipamentos();
            await atualizarEstatisticas();
        } catch (error) {
            console.error('Erro ao excluir equipamento:', error);
            alert("Erro ao conectar com o servidor");
        }
    }
}

/* =============================
   LOGOUT
============================= */
function logout() {
    localStorage.removeItem('gestorLogado');
    document.getElementById("app").style.display = "none";
    document.getElementById("loginPage").style.display = "block";
    
    document.getElementById("login-email").value = "";
    document.getElementById("login-senha").value = "";
}

/* =============================
   INICIALIZAÇÃO
============================= */
document.addEventListener('DOMContentLoaded', function() {
    const gestorLogado = localStorage.getItem('gestorLogado');
    if (gestorLogado) {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("app").style.display = "block";
        carregarDadosIniciais();
    } else {
        document.getElementById("loginPage").style.display = "block";
    }
});
/* =============================
   CADASTRAR ALUNO COM PLANO - CORRIGIDO
============================= */
async function registerStudent() {
    const nome = document.getElementById("r-name").value.trim();
    const telefone = document.getElementById("r-phone").value.trim();
    const email = document.getElementById("r-email").value.trim();
    const senha = document.getElementById("r-pass").value.trim();
    const plano = document.getElementById("plano-selecionado").value;

    console.log('📝 Dados do aluno:', { nome, telefone, email, senha, plano });

    // VALIDAÇÃO COMPLETA
    if (!nome || !email || !senha || !plano) {
        alert("Preencha todos os campos e selecione um plano!");
        return;
    }

    // VALIDAÇÃO DE EMAIL
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert("Por favor, insira um email válido!");
        return;
    }

    // VALIDAÇÃO DE SENHA
    if (senha.length < 4) {
        alert("A senha deve ter pelo menos 4 caracteres!");
        return;
    }

    try {
        console.log('🔄 Enviando dados para o servidor...');
        
        const response = await fetch(`${API_URL}/alunos`, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ 
                nome, 
                email, 
                telefone: telefone || null, 
                senha, 
                plano 
            })
        });

        console.log('📡 Status da resposta:', response.status);
        
        // Verificar se a resposta é JSON válido
        const text = await response.text();
        console.log('📄 Resposta do servidor:', text);
        
        let data;
        try {
            data = JSON.parse(text);
        } catch (parseError) {
            console.error('❌ Erro ao parsear JSON:', parseError);
            alert("Resposta inválida do servidor. Verifique o console.");
            return;
        }

        if (!response.ok) {
            const errorMsg = data.message || `Erro ${response.status} ao cadastrar aluno!`;
            alert(errorMsg);
            return;
        }

        if (!data.success) {
            alert(data.message || "Erro ao cadastrar aluno!");
            return;
        }

        console.log('✅ Aluno cadastrado com sucesso!', data);
        
        // Mostrar mensagem de sucesso
        const messageDiv = document.getElementById("register-message");
        messageDiv.innerHTML = `<div class="success">${data.message}</div>`;
        
        // Limpar formulário
        document.getElementById("r-name").value = "";
        document.getElementById("r-phone").value = "";
        document.getElementById("r-email").value = "";
        document.getElementById("r-pass").value = "";
        document.querySelectorAll('.plano-option').forEach(option => {
            option.classList.remove('selected');
        });
        document.getElementById("plano-selecionado").value = "";
        
        // Recarregar dados
        await carregarAlunos();
        await atualizarEstatisticas();
        
        // Limpar mensagem após 3 segundos
        setTimeout(() => {
            messageDiv.innerHTML = "";
        }, 3000);
        
    } catch (error) {
        console.error('❌ Erro ao cadastrar aluno:', error);
        alert("Erro de conexão com o servidor. Verifique se o servidor está rodando na porta 3000.");
    }
}