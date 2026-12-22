const FLAGS = {
  BR: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Flag_of_Brazil.svg/40px-Flag_of_Brazil.svg.png',
  MG: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Bandeira_de_Minas_Gerais.svg/40px-Bandeira_de_Minas_Gerais.svg.png',
  SP: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Bandeira_do_estado_de_S%C3%A3o_Paulo.svg/40px-Bandeira_do_estado_de_S%C3%A3o_Paulo.svg.png',
  RJ: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Bandeira_do_estado_do_Rio_de_Janeiro.svg/40px-Bandeira_do_estado_do_Rio_de_Janeiro.svg.png',
  BA: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Bandeira_da_Bahia.svg/40px-Bandeira_da_Bahia.svg.png',
  AM: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Bandeira_do_Amazonas.svg/40px-Bandeira_do_Amazonas.svg.png'
};

const ESTADO_PADRAO = {
  nivel: 1, xp: 0, energia: 200, energiaMax: 200,
  dinheiro: 1500, ouro: 50,
  forca: 10, educacao: 10, resistencia: 10, dano: 0,
  minerio: 0, petroleo: 0, tanques: 0, energetico: 2,
  regiao: 'Zona da Mata', estado: 'Minas Gerais', uf: 'MG',
  warAtk: 14500, warDef: 10500, warSec: 3599
};

let g = JSON.parse(localStorage.getItem('op_save_v4')) || { ...ESTADO_PADRAO };

function salvar() {
  localStorage.setItem('op_save_v4', JSON.stringify(g));
  atualizarUI();
}

function vibrar(ms = 20) {
  if (navigator.vibrate) navigator.vibrate(ms);
}