const API = "/tarefas";
const AUTH = "/auth";
let usuarioAtual = null;

async function obterCsrf(){
 const resposta = await fetch(`${AUTH}/csrf`, {credentials:"same-origin"});
 if(!resposta.ok) throw new Error(`Não foi possível obter o token de segurança (HTTP ${resposta.status}).`);
 const dados = await resposta.json();
 return dados.token;
}

async function requisicao(url, opcoes={}){
 const metodo = (opcoes.method || "GET").toUpperCase();
 const headers = new Headers(opcoes.headers || {});
 if(["POST","PUT","PATCH","DELETE"].includes(metodo)){
  headers.set("X-XSRF-TOKEN", await obterCsrf());
 }
 return fetch(url, {...opcoes, method:metodo, headers, credentials:"same-origin"});
}

function mostrarAcesso(){
 document.body.classList.remove("autenticado");
 document.body.classList.add("sem-sessao");
 usuarioAtual=null;
 sessionStorage.removeItem("or-usuario-atual");
 fecharMenuPerfil();
 tarefas=[];
 render();
}

function mostrarAplicacao(usuario){
 usuarioAtual=usuario||usuarioAtual;
 if(usuarioAtual){
  sessionStorage.setItem("or-usuario-atual",JSON.stringify({nome:usuarioAtual.nome||"",email:usuarioAtual.email||""}));
  const nome=usuarioAtual.nome||usuarioAtual.email||"U";
  $("profileAvatar").textContent=Array.from(nome.trim())[0]?.toLocaleUpperCase("pt-BR")||"U";
  $("profileMenuName").textContent=usuarioAtual.nome||"";
  $("profileMenuEmail").textContent=usuarioAtual.email||"";
 }
 document.body.classList.remove("sem-sessao");
 document.body.classList.add("autenticado");
}
function fecharMenuPerfil(){
 const menu=$("menuPerfil"),botao=$("btnPerfil");
 if(menu)menu.classList.add("hidden");
 if(botao)botao.setAttribute("aria-expanded","false");
}
function alternarMenuPerfil(){
 const menu=$("menuPerfil"),botao=$("btnPerfil");
 const abrir=menu.classList.contains("hidden");
 menu.classList.toggle("hidden",!abrir);
 botao.setAttribute("aria-expanded",String(abrir));
}

function mensagemResposta(texto, fallback){
 try{const obj=JSON.parse(texto);return obj.message || obj.erro || obj.detail || fallback;}catch{return texto || fallback;}
}

const $ = id => document.getElementById(id);
let tarefas = [], filtro = "todas", selecionada = localISO(), mes = new Date(), toastTimer;
let idioma = localStorage.getItem("or-idioma") || "pt";
let tema = localStorage.getItem("or-tema") || "dark";
const MINUTOS_LEMBRETE = 10;
let lembretesAtivos = localStorage.getItem("or-lembretes-ativos") === "true";
const traducoes = {
 pt:{brandEyebrow:"MINHA ROTINA",newTask:"Nova tarefa",lightMode:"Tema claro",darkMode:"Tema escuro",heroEyebrow:"SUA ROTINA, NO SEU RITMO",heroTitle:"Organize seus dias.<br><em>Conquiste seus planos.</em>",heroText:"Pequenos passos. Grandes possibilidades.",reminderTitle:"Lembretes da sua rotina",reminderText:"Receba um aviso 10 minutos antes do horário planejado. Mantenha esta página aberta.",enableReminders:"Ativar lembretes",remindersOn:"Lembretes ativados ✓",remindersOff:"Lembretes desativados",remindersOffMessage:"Você não receberá novos avisos até ativar novamente.",calendarEyebrow:"PLANEJAMENTO",today:"Voltar para hoje",hasTasks:"Dia com tarefas",selectedRoutine:"ROTINA SELECIONADA",total:"Total",pending:"Pendentes",completed:"Concluídas",all:"Todas",overviewEyebrow:"CONTINUE NO SEU RITMO",nextDays:"Próximos dias",overviewHint:"Selecione um dia para ver sua rotina",taskDetails:"DETALHES DA TAREFA",taskTitle:"Título <span class='required-mark'>*</span>",titlePlaceholder:"Ex.: Estudar Java",description:"Descrição",descriptionPlaceholder:"O que você precisa fazer?",category:"Categoria",general:"Geral",study:"Estudos",work:"Trabalho",personal:"Pessoal",home:"Casa",taskDay:"Dia da rotina <span class='required-mark'>*</span>",plannedTime:"Horário planejado",timeHint:"Você receberá um lembrete 10 minutos antes.",cancel:"Cancelar",saveTask:"Salvar tarefa",editTask:"Editar tarefa",close:"Fechar",noDescription:"Sem descrição.",createdAt:"criada às",plannedFor:"Planejada para",task:"tarefa",tasks:"tarefas",plannedTask:"tarefa planejada",plannedTasks:"tarefas planejadas",noneYet:"Nenhuma tarefa ainda",noPending:"Nenhuma tarefa pendente neste dia.",allDone:"Todas as tarefas deste dia já foram concluídas.",noCompleted:"Nenhuma tarefa concluída neste dia.",noTasks:"Nenhuma tarefa cadastrada neste dia.",addToStart:"Adicione uma tarefa para começar a organizar sua rotina.",congratsTitle:"Você conseguiu! 🎉",congratsText:"Todas as tarefas deste dia foram concluídas. Parabéns pelo seu esforço!",requiredTitle:"Este campo é obrigatório.",requiredDate:"Selecione o dia da rotina.",saveError:"Não foi possível salvar a tarefa. Verifique se a API está funcionando.",loadError:"Não foi possível conectar ao backend. Verifique se o Spring Boot está rodando.",deleteConfirm:"Tem certeza que deseja excluir esta tarefa?",deleteError:"Não foi possível excluir a tarefa.",updateError:"Não foi possível alterar a tarefa.",reminderPermission:"Permita as notificações do navegador para receber lembretes.",reminderDenied:"As notificações estão bloqueadas. Libere a permissão nas configurações do navegador.",reminderUnsupported:"Este navegador não oferece suporte a notificações.",reminderSecure:"As notificações precisam de HTTPS ou de localhost.",reminderInAppMessage:"Este aparelho não exibe notificações do navegador. Os lembretes aparecerão nesta página enquanto ela estiver aberta.",reminderEnabledMessage:"Pronto! Você receberá avisos 10 minutos antes das tarefas.",reminderTitleNotification:"Sua tarefa está chegando! ⏰",reminderBody:"Começa em 10 minutos: ",reminderLateBody:"Sua tarefa está prevista para agora: ",edit:"Editar",delete:"Excluir",finish:"Concluir",undo:"Desmarcar",loading:"Atualizando...",allDoneDay:"As tarefas do dia já foram concluídas!",todayLabel:"Hoje"},
 en:{brandEyebrow:"MY ROUTINE",newTask:"New task",lightMode:"Light theme",darkMode:"Dark theme",heroEyebrow:"YOUR ROUTINE, YOUR PACE",heroTitle:"Organize your days.<br><em>Make your plans happen.</em>",heroText:"Small steps. Endless possibilities.",reminderTitle:"Routine reminders",reminderText:"Get an alert 10 minutes before the planned time. Keep this page open.",enableReminders:"Enable reminders",remindersOn:"Reminders enabled ✓",remindersOff:"Reminders disabled",remindersOffMessage:"You will not receive new alerts until you enable them again.",calendarEyebrow:"PLANNING",today:"Back to today",hasTasks:"Day with tasks",selectedRoutine:"SELECTED ROUTINE",total:"Total",pending:"Pending",completed:"Completed",all:"All",overviewEyebrow:"KEEP YOUR OWN PACE",nextDays:"Upcoming days",overviewHint:"Choose a day to view your routine",taskDetails:"TASK DETAILS",taskTitle:"Title <span class='required-mark'>*</span>",titlePlaceholder:"E.g. Study Java",description:"Description",descriptionPlaceholder:"What do you need to do?",category:"Category",general:"General",study:"Study",work:"Work",personal:"Personal",home:"Home",taskDay:"Routine day <span class='required-mark'>*</span>",plannedTime:"Planned time",timeHint:"You will receive a reminder 10 minutes beforehand.",cancel:"Cancel",saveTask:"Save task",editTask:"Edit task",close:"Close",noDescription:"No description.",createdAt:"created at",plannedFor:"Planned for",task:"task",tasks:"tasks",plannedTask:"planned task",plannedTasks:"planned tasks",noneYet:"No tasks yet",noPending:"No pending tasks for this day.",allDone:"All tasks for this day have been completed.",noCompleted:"No completed tasks for this day.",noTasks:"No tasks added for this day.",addToStart:"Add a task to start organizing your routine.",congratsTitle:"You did it! 🎉",congratsText:"You completed every task for this day. Great work!",requiredTitle:"This field is required.",requiredDate:"Choose a routine day.",saveError:"Could not save the task. Check whether the API is running.",loadError:"Could not connect to the backend. Make sure Spring Boot is running.",deleteConfirm:"Are you sure you want to delete this task?",deleteError:"Could not delete the task.",updateError:"Could not update the task.",reminderPermission:"Allow browser notifications to receive reminders.",reminderDenied:"Notifications are blocked. Allow them in your browser settings.",reminderUnsupported:"This browser does not support notifications.",reminderSecure:"Notifications require HTTPS or localhost.",reminderInAppMessage:"This device does not show browser notifications. Reminders will appear on this page while it is open.",reminderEnabledMessage:"All set! You will receive alerts 10 minutes before tasks.",reminderTitleNotification:"Your task is coming up! ⏰",reminderBody:"Starts in 10 minutes: ",reminderLateBody:"Your task is scheduled for now: ",edit:"Edit",delete:"Delete",finish:"Complete",undo:"Undo",loading:"Loading...",allDoneDay:"All tasks for this day are complete!",todayLabel:"Today"}
};
Object.assign(traducoes.pt, {
 accountEyebrow:"SEU ESPAÇO PESSOAL", loginTitle:"Entre na sua conta", loginIntro:"Acesse suas tarefas e continue no seu ritmo.",
 emailLabel:"E-mail", passwordLabel:"Senha", loginButton:"Entrar", noAccount:"Ainda não tem uma conta?", createAccount:"Criar conta",
 nameLabel:"Nome", passwordHint:"Use de 8 a 10 caracteres.", registerButton:"Criar minha conta", hasAccount:"Já tem uma conta?", loginLink:"Fazer login", logout:"Sair",
 loginError:"Não foi possível entrar. Confira seu e-mail e sua senha.", registerTitle:"Crie sua conta", registerIntro:"Sua rotina, suas tarefas e seu espaço.", showPassword:"Mostrar senha", hidePassword:"Ocultar senha", previousMonth:"Mês anterior", nextMonth:"Próximo mês", close:"Fechar", filters:"Filtros", openAccount:"Abrir dados da conta", reminderArea:"Lembretes", registerSuccess:"Conta criada! Agora entre com seu e-mail e senha.", registerError:"Não foi possível criar a conta. Confira os dados informados.", logoutError:"Não foi possível encerrar a sessão.", accountDetails:"Sua conta", passwordProtected:"Protegida por segurança", passwordSecurityNote:"Sua senha não fica visível. Ela é armazenada de forma protegida.", allTasksDoneNotification:"Dia concluído! 🎉", allTasksDoneBody:"Você concluiu todas as tarefas deste dia. Parabéns pelo seu esforço!"
});
Object.assign(traducoes.en, {
 accountEyebrow:"YOUR PERSONAL SPACE", loginTitle:"Sign in to your account", loginIntro:"Access your tasks and keep moving at your own pace.",
 emailLabel:"Email", passwordLabel:"Password", loginButton:"Sign in", noAccount:"Don't have an account yet?", createAccount:"Create account",
 nameLabel:"Name", passwordHint:"Use 8 to 10 characters.", registerButton:"Create my account", hasAccount:"Already have an account?", loginLink:"Sign in", logout:"Sign out",
 loginError:"Could not sign in. Check your email and password.", registerTitle:"Create your account", registerIntro:"Your routine, your tasks, your own space.", showPassword:"Show password", hidePassword:"Hide password", previousMonth:"Previous month", nextMonth:"Next month", close:"Close", filters:"Filters", openAccount:"Open account details", reminderArea:"Reminders", registerSuccess:"Account created! Now sign in with your email and password.", registerError:"Could not create the account. Check the information.", logoutError:"Could not end the session.", accountDetails:"Your account", passwordProtected:"Protected for security", passwordSecurityNote:"Your password is not visible. It is stored securely.", allTasksDoneNotification:"Day completed! 🎉", allTasksDoneBody:"You completed every task for this day. Great work!"
});
const tr = key => traducoes[idioma][key] || key;
function pad(n){return String(n).padStart(2,"0")}
function localISO(d=new Date()){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`}
function formatarHorario(v){if(!v)return "";if(Array.isArray(v))return `${pad(v[0]??0)}:${pad(v[1]??0)}`;if(typeof v==="object"&&v.hour!==undefined)return `${pad(v.hour)}:${pad(v.minute??0)}`;return String(v).slice(0,5)}
function horarioDa(t){return formatarHorario(t.horarioTarefa ?? t.horarioPlanejado ?? t.horario ?? null)}
function dataT(t){return t.dataTarefa || (t.dataCriacao ? t.dataCriacao.slice(0,10) : "")}
function esc(v){return String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}
function cat(c){return ({ESTUDOS:tr("study"),TRABALHO:tr("work"),PESSOAL:tr("personal"),CASA:tr("home")})[c]||tr("general")}
function aplicarTema(){document.documentElement.dataset.theme=tema;const escuro=tema==="dark";$ ("iconeTema").textContent=escuro?"☀":"☾";$ ("textoTema").textContent=escuro?tr("lightMode"):tr("darkMode");$("btnTema").setAttribute("aria-label",escuro?tr("lightMode"):tr("darkMode"));localStorage.setItem("or-tema",tema)}
function aplicarIdioma(){
 document.documentElement.lang=idioma==="pt"?"pt-BR":"en";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(traducoes[idioma][k]!==undefined)el.innerHTML=tr(k)});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=tr(el.dataset.i18nPlaceholder));
 document.querySelectorAll("[data-i18n-aria]").forEach(el=>el.setAttribute("aria-label",tr(el.dataset.i18nAria)));
 document.querySelectorAll("[data-i18n-title]").forEach(el=>el.title=tr(el.dataset.i18nTitle));
 $("btnIdioma").textContent=idioma==="pt"?"EN":"PT";
 $("btnIdioma").setAttribute("aria-label",idioma==="pt"?"Switch to English":"Mudar para português");
 document.querySelectorAll(".password-toggle").forEach(botao=>{const visivel=$(botao.dataset.passwordTarget).type==="text";botao.setAttribute("aria-label",tr(visivel?"hidePassword":"showPassword"));botao.title=tr(visivel?"hidePassword":"showPassword")});
 document.title="Organizar Rotina";localStorage.setItem("or-idioma",idioma);aplicarTema();render();atualizarBotaoNotificacoes();
}
function toast(titulo,mensagem){$("toastTitle").textContent=titulo;$("toastMessage").textContent=mensagem;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$ ("toast").classList.remove("show"),5500)}
async function carregar(){
 try{
  // Primeiro confirma a identidade diretamente na sessão do servidor.
  const respostaUsuario=await requisicao(`${AUTH}/me`);
  if(respostaUsuario.status===401 || respostaUsuario.status===403){
   mostrarAcesso();
   alternarFormularioAuth(false);
   return false;
  }
  if(!respostaUsuario.ok)throw Error(`Falha ao validar sessão: HTTP ${respostaUsuario.status}`);
  const usuario=await respostaUsuario.json();
  if(!usuario || !usuario.email){
   mostrarAcesso();
   alternarFormularioAuth(false);
   return false;
  }
  mostrarAplicacao(usuario);

  // Só busca tarefas depois de confirmar qual usuário está autenticado.
  const r=await requisicao(API);
  if(r.status===401 || r.status===403){
   mostrarAcesso();
   alternarFormularioAuth(false);
   return false;
  }
  if(!r.ok)throw Error(`HTTP ${r.status}`);
  const dados=await r.json();
  tarefas=Array.isArray(dados)?dados:[];
  $("mensagem").textContent="";
  render();verificarLembretes();return true;
 }catch(e){
  console.error("Erro ao validar sessão ou carregar tarefas:",e);
  // Falha fechada: nunca manter tarefas/perfil antigos se a sessão não puder ser validada.
  mostrarAcesso();
  alternarFormularioAuth(false);
  $("mensagem").textContent=tr("loadError");
  $("authFeedback").textContent=tr("loadError");
  return false;
 }
}
function calendario(){const y=mes.getFullYear(),m=mes.getMonth();$("mesLabel").textContent=new Date(y,m,1).toLocaleDateString(idioma==="pt"?"pt-BR":"en-US",{month:"long"});$("anoLabel").textContent=y;const first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),prev=new Date(y,m,0).getDate(),arr=[];for(let i=first-1;i>=0;i--)arr.push(`<button class="muted" disabled>${prev-i}</button>`);for(let d=1;d<=last;d++){const iso=`${y}-${pad(m+1)}-${pad(d)}`,cl=[];if(iso===localISO())cl.push("today");if(iso===selecionada)cl.push("selected");if(tarefas.some(t=>dataT(t)===iso))cl.push("has");arr.push(`<button class="${cl.join(" ")}" type="button" onclick="selecionar('${iso}')" aria-label="${iso}">${d}</button>`)}while(arr.length%7)arr.push(`<button class="muted" disabled>${arr.length%7}</button>`);$("days").innerHTML=arr.join("");const nomes=idioma==="pt"?["DOM","SEG","TER","QUA","QUI","SEX","SÁB"]:["SUN","MON","TUE","WED","THU","FRI","SAT"];$("weekDays").innerHTML=nomes.map(n=>`<span>${n}</span>`).join("")}
function selecionar(d){selecionada=d;mes=new Date(d+"T12:00:00");render()}
function tarefasDoDia(){return tarefas.filter(t=>dataT(t)===selecionada).sort((a,b)=>(horarioDa(a)||"99:99").localeCompare(horarioDa(b)||"99:99"))}
function dia(){const base=tarefasDoDia(),view=filtro==="pendentes"?base.filter(t=>!t.concluida):filtro==="concluidas"?base.filter(t=>t.concluida):base;const d=new Date(selecionada+"T12:00:00"),nome=d.toLocaleDateString(idioma==="pt"?"pt-BR":"en-US",{weekday:"long",day:"2-digit",month:"long"});$("diaTitulo").textContent=nome[0].toUpperCase()+nome.slice(1);$("diaSubtitulo").textContent=`${tr("plannedFor")} ${d.toLocaleDateString(idioma==="pt"?"pt-BR":"en-US")}`;$("count").textContent=`${base.length} ${base.length===1?tr("task"):tr("tasks")}`;$("total").textContent=base.length;$("pendentes").textContent=base.filter(t=>!t.concluida).length;$("concluidas").textContent=base.filter(t=>t.concluida).length;if(!view.length){let titulo,apoio;if(filtro==="pendentes"){titulo=tr("noPending");apoio=base.length?tr("allDone"):tr("addToStart")}else if(filtro==="concluidas"){titulo=tr("noCompleted");apoio=tr("addToStart")}else if(base.length&&base.every(t=>t.concluida)){titulo=tr("allDoneDay");apoio=tr("congratsText")}else{titulo=tr("noTasks");apoio=tr("addToStart")}$("lista").innerHTML=`<div class="empty"><strong>${esc(titulo)}</strong><p>${esc(apoio)}</p></div>`;return}$("lista").innerHTML=view.map((t,i)=>{const h=horarioDa(t);return `<article class="task ${t.concluida?"done":""}" style="animation-delay:${i*35}ms"><button class="check" type="button" title="${t.concluida?tr("undo"):tr("finish")}" onclick="toggle(${Number(t.id)},${Boolean(t.concluida)})">${t.concluida?"✓":""}</button><div><h3>${esc(t.titulo)}</h3><p>${esc(t.descricao||tr("noDescription"))}</p><div class="meta"><span class="badge">${esc(cat(t.categoria))}</span>${h?`<span class="time-badge">◷ ${esc(tr("plannedFor"))} ${esc(h)}</span>`:""}<span>📅 ${d.toLocaleDateString(idioma==="pt"?"pt-BR":"en-US")}</span>${t.dataCriacao?`<span>${tr("createdAt")} ${esc(String(t.dataCriacao).slice(11,16))}</span>`:""}</div></div><div class="actions"><button class="action" type="button" onclick="editarPorId(${Number(t.id)})">${tr("edit")}</button><button class="action delete" type="button" onclick="excluir(${Number(t.id)})">${tr("delete")}</button></div></article>`}).join("")}
function proximos(){const base=new Date(selecionada+"T12:00:00"),arr=[];for(let i=0;i<4;i++){const d=new Date(base);d.setDate(d.getDate()+i);const iso=localISO(d),n=tarefas.filter(t=>dataT(t)===iso).length;arr.push(`<button class="next-card" type="button" onclick="selecionar('${iso}')"><strong>${d.toLocaleDateString(idioma==="pt"?"pt-BR":"en-US",{weekday:"long",day:"2-digit"})}</strong><small>${d.toLocaleDateString(idioma==="pt"?"pt-BR":"en-US",{month:"long"})}</small><p>${n?`${n} ${n===1?tr("plannedTask"):tr("plannedTasks")}`:tr("noneYet")}</p></button>`)}$("proximos").innerHTML=arr.join("")}
function render(){calendario();dia();proximos()}
function abrir(t=null){$("erroTitulo").textContent="";$("erroData").textContent="";["titulo","dataTarefa"].forEach(id=>$(id).classList.remove("invalid"));$("modal").classList.remove("hidden");$("tituloModal").textContent=t?tr("editTask"):tr("newTask");$("tarefaId").value=t?.id||"";$("titulo").value=t?.titulo||"";$("descricao").value=t?.descricao||"";$("categoria").value=t?.categoria||"";$("dataTarefa").value=t?dataT(t):selecionada;$("horarioTarefa").value=t?horarioDa(t):"";setTimeout(()=>$ ("titulo").focus(),40)}
function editarPorId(id){const t=tarefas.find(x=>Number(x.id)===Number(id));if(t)abrir(t)}function editar(t){abrir(t)}function fechar(){$("modal").classList.add("hidden")}
function validarCampo(id,erroId,mensagem){const c=$(id),ok=!!c.value.trim();c.classList.toggle("invalid",!ok);$(erroId).textContent=ok?"":mensagem;return ok}
async function salvar(e){e.preventDefault();const okT=validarCampo("titulo","erroTitulo",tr("requiredTitle")),okD=validarCampo("dataTarefa","erroData",tr("requiredDate"));if(!okT||!okD){(!okT?$("titulo"):$ ("dataTarefa")).focus();return}const horario=$("horarioTarefa").value;const dados={titulo:$("titulo").value.trim(),descricao:$("descricao").value.trim()||null,categoria:$("categoria").value||null,dataTarefa:$("dataTarefa").value,horarioPlanejado:horario||null};const id=$("tarefaId").value;try{const r=await requisicao(id?`${API}/${id}`:API,{method:id?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(dados)});if(!r.ok){const detalhe=await r.text();throw Error(`${r.status} ${detalhe}`)}const salvo=await r.json();fechar();selecionada=dados.dataTarefa;mes=new Date(selecionada+"T12:00:00");await carregar();if(horario&&!salvo.horarioPlanejado){console.warn("A API não devolveu horarioPlanejado. Resposta:",salvo)} }catch(err){console.error("Erro ao salvar tarefa:",err);toast(tr("saveError"),String(err.message||err))}}
async function toggle(id,done){
 const tarefaAntes=tarefas.find(t=>Number(t.id)===Number(id));
 const dataAfetada=tarefaAntes?dataT(tarefaAntes):selecionada;
 const haviaPendentes=tarefas.some(t=>dataT(t)===dataAfetada&&!t.concluida);
 try{
  const r=await requisicao(`${API}/${id}/${done?"desconcluir":"concluir"}`,{method:"PUT"});
  if(!r.ok)throw Error(r.status);
  await carregar();
  const tarefasDoDiaAtualizadas=tarefas.filter(t=>dataT(t)===dataAfetada);
  const todasConcluidas=tarefasDoDiaAtualizadas.length>0&&tarefasDoDiaAtualizadas.every(t=>t.concluida);
  if(!done&&haviaPendentes&&todasConcluidas)notificarDiaConcluido(dataAfetada);
 }catch(e){console.error(e);toast(tr("updateError"),e.message)}
}
function notificarDiaConcluido(data){
 const diaFormatado=new Date(`${data}T12:00:00`).toLocaleDateString(idioma==="pt"?"pt-BR":"en-US",{day:"2-digit",month:"long"});
 const mensagem=`${tr("allTasksDoneBody")} (${diaFormatado})`;
 toast(tr("allTasksDoneNotification"),mensagem);
 if("Notification" in window&&Notification.permission==="granted"){
  try{new Notification(tr("allTasksDoneNotification"),{body:mensagem,tag:`or-dia-concluido-${data}`,renotify:true});}
  catch(e){console.warn("Não foi possível exibir a notificação do navegador:",e)}
 }
}
async function excluir(id){if(!confirm(tr("deleteConfirm")))return;try{const r=await requisicao(`${API}/${id}`,{method:"DELETE"});if(!r.ok)throw Error(r.status);await carregar()}catch(e){console.error(e);toast(tr("deleteError"),e.message)}}
function chaveLembrete(t){return `or-lembrete-v2-${t.id}-${dataT(t)}-${horarioDa(t)}`}
function verificarLembretes(){
 if(!lembretesAtivos)return;
 const notificacaoNativa=("Notification" in window)&&Notification.permission==="granted";
 const agora=new Date();
 for(const t of tarefas){
  const h=horarioDa(t),data=dataT(t);
  if(t.concluida||!t.id||!h||!data)continue;
  const partes=h.split(":").map(Number),hh=partes[0],mm=partes[1];
  if(!Number.isInteger(hh)||!Number.isInteger(mm)||hh<0||hh>23||mm<0||mm>59)continue;
  const prazo=new Date(`${data}T${pad(hh)}:${pad(mm)}:00`);
  if(Number.isNaN(prazo.getTime()))continue;
  const diferencaMinutos=(prazo.getTime()-agora.getTime())/60000;
  const chave=chaveLembrete(t);
  // Avisa nos 10 minutos anteriores; se a página ficou aberta/voltou tarde,
  // ainda entrega um aviso por até 2 minutos depois do horário.
  if(diferencaMinutos>MINUTOS_LEMBRETE||diferencaMinutos< -2||localStorage.getItem(chave))continue;
  const corpo=diferencaMinutos>=0?`${tr("reminderBody")}${t.titulo}`:`${tr("reminderLateBody")}${t.titulo}`;
  try{
   if(notificacaoNativa){
    new Notification(tr("reminderTitleNotification"),{body:corpo,tag:chave,renotify:false});
   }else{
    toast(tr("reminderTitleNotification"),corpo);
   }
   localStorage.setItem(chave,"1");
  }catch(e){console.warn("Falha ao mostrar lembrete",e)}
 }
}
async function ativarNotificacoes(){
 if(lembretesAtivos){
  lembretesAtivos=false;localStorage.setItem("or-lembretes-ativos","false");
  atualizarBotaoNotificacoes();toast(tr("remindersOff"),tr("remindersOffMessage"));return;
 }
 // Em celulares/navegadores sem Notification (ou sem HTTPS), mantém lembretes
 // dentro da página em vez de exibir uma mensagem longa ou bloquear o botão.
 if(!("Notification" in window)||!window.isSecureContext){
  lembretesAtivos=true;localStorage.setItem("or-lembretes-ativos","true");
  atualizarBotaoNotificacoes();toast(tr("remindersOn"),tr("reminderInAppMessage"));verificarLembretes();return;
 }
 if(Notification.permission==="denied"){
  lembretesAtivos=true;localStorage.setItem("or-lembretes-ativos","true");
  atualizarBotaoNotificacoes();toast(tr("remindersOn"),tr("reminderInAppMessage"));verificarLembretes();return;
 }
 try{
  const p=Notification.permission==="granted"?"granted":await Notification.requestPermission();
  lembretesAtivos=true;localStorage.setItem("or-lembretes-ativos","true");
  atualizarBotaoNotificacoes();
  toast(tr("remindersOn"),p==="granted"?tr("reminderEnabledMessage"):tr("reminderInAppMessage"));
  verificarLembretes();
 }catch(e){
  console.error(e);lembretesAtivos=true;localStorage.setItem("or-lembretes-ativos","true");
  atualizarBotaoNotificacoes();toast(tr("remindersOn"),tr("reminderInAppMessage"));
 }
}
function atualizarBotaoNotificacoes(){
 const b=$("btnNotificacoes");if(!b)return;
 b.disabled=false;
 if(lembretesAtivos){b.textContent=tr("remindersOn");b.classList.add("enabled");b.setAttribute("aria-pressed","true")}
 else{b.textContent=tr("enableReminders");b.classList.remove("enabled");b.setAttribute("aria-pressed","false")}
}
function alternarFormularioAuth(cadastro){
 $("loginForm").classList.toggle("hidden",cadastro);
 $("registerForm").classList.toggle("hidden",!cadastro);
 $("authTitle").textContent=cadastro?tr("registerTitle"):tr("loginTitle");
 $("authIntro").textContent=cadastro?tr("registerIntro"):tr("loginIntro");
 $("authFeedback").textContent="";$("authFeedback").classList.remove("success");
}


document.querySelectorAll(".password-toggle").forEach(botao=>{
 botao.addEventListener("click",()=>{
  const campo=$(botao.dataset.passwordTarget);const mostrar=campo.type==="password";
  campo.type=mostrar?"text":"password";
  botao.innerHTML=mostrar
   ? '<svg class="password-eye" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a16 16 0 01-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.5 10.5 0 004-.8"/></svg>'
   : '<svg class="password-eye" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  botao.setAttribute("aria-label",tr(mostrar?"hidePassword":"showPassword"));
  botao.title=tr(mostrar?"hidePassword":"showPassword");
 });
});

$("mostrarCadastro").addEventListener("click",()=>alternarFormularioAuth(true));
$("mostrarLogin").addEventListener("click",()=>alternarFormularioAuth(false));

$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();const botao=$("loginForm").querySelector("button[type=submit]");botao.disabled=true;
 $("authFeedback").textContent="";
 try{
  const resposta=await requisicao(`${AUTH}/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:$("loginEmail").value.trim(),senha:$("loginSenha").value})});
  if(!resposta.ok){const txt=await resposta.text();throw new Error(mensagemResposta(txt,tr("loginError")));}
  const usuario=await resposta.json();mostrarAplicacao(usuario);await obterCsrf();
  const ok=await carregar();if(!ok)throw new Error(tr("loginError"));
  $("loginSenha").value="";$("authFeedback").textContent="";
 }catch(err){console.error("Falha no login:",err);mostrarAcesso();$("authFeedback").textContent=tr("loginError");}
 finally{botao.disabled=false;}
});

$("registerForm").addEventListener("submit",async e=>{
 e.preventDefault();const botao=$("registerForm").querySelector("button[type=submit]");botao.disabled=true;
 $("authFeedback").textContent="";$("authFeedback").classList.remove("success");
 const dados={nome:$("registerNome").value.trim(),email:$("registerEmail").value.trim(),senha:$("registerSenha").value};
 try{
  const resposta=await requisicao("/usuarios/cadastro",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(dados)});
  if(!resposta.ok){const txt=await resposta.text();throw new Error(mensagemResposta(txt,tr("registerError")));}
  $("loginEmail").value=dados.email;$("loginSenha").value="";$("registerForm").reset();alternarFormularioAuth(false);
  $("authFeedback").textContent=tr("registerSuccess");$("authFeedback").classList.add("success");
 }catch(err){console.error("Falha no cadastro:",err);$("authFeedback").textContent=err.message||tr("registerError");}
 finally{botao.disabled=false;}
});

$("btnSair").addEventListener("click",async()=>{
 try{const resposta=await requisicao(`${AUTH}/logout`,{method:"POST"});if(!resposta.ok)throw new Error(`HTTP ${resposta.status}`);mostrarAcesso();alternarFormularioAuth(false);$("authFeedback").textContent=idioma==="pt"?"Você saiu da sua conta.":"You have signed out.";$("authFeedback").classList.add("success");}
 catch(err){console.error(err);toast(tr("logoutError"),err.message);}
});

$("btnPerfil").addEventListener("click",alternarMenuPerfil);
document.addEventListener("click",e=>{if(!$("profileWrap").contains(e.target))fecharMenuPerfil()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")fecharMenuPerfil()});
$("btnTema").addEventListener("click",()=>{tema=tema==="dark"?"light":"dark";aplicarTema()});$("btnIdioma").addEventListener("click",()=>{idioma=idioma==="pt"?"en":"pt";aplicarIdioma();atualizarBotaoNotificacoes()});$("btnNotificacoes").addEventListener("click",ativarNotificacoes);$("btnNovaTarefa").addEventListener("click",()=>abrir());$("btnFechar").addEventListener("click",fechar);$("btnCancelar").addEventListener("click",fechar);$("modal").addEventListener("click",e=>{if(e.target===$("modal"))fechar()});$("form").addEventListener("submit",salvar);$("mesAnterior").addEventListener("click",()=>{mes.setMonth(mes.getMonth()-1);calendario()});$("mesProximo").addEventListener("click",()=>{mes.setMonth(mes.getMonth()+1);calendario()});$("btnHoje").addEventListener("click",()=>selecionar(localISO()));$("dataFiltro")?.addEventListener("change",e=>selecionar(e.target.value));document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");filtro=b.dataset.filter;dia()}));$("dataTarefa").addEventListener("change",()=>$("erroData").textContent="");$("titulo").addEventListener("input",()=>$("erroTitulo").textContent="");
if("Notification"in window)atualizarBotaoNotificacoes();
// Não restaura nome/e-mail do sessionStorage como prova de login.
// A sessão só é aceita depois da confirmação do endpoint /auth/me.
sessionStorage.removeItem("or-usuario-atual");
aplicarIdioma();alternarFormularioAuth(false);mostrarAcesso();carregar();setInterval(verificarLembretes,15000);setInterval(()=>{if(document.body.classList.contains("autenticado"))carregar()},60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden&&document.body.classList.contains("autenticado")){carregar();verificarLembretes()}});
