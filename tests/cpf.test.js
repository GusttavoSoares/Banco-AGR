import test from 'node:test';
import assert from 'node:assert/strict';
import { campoValor,validar } from '../src/utils/validacao.js';
import { modelos } from '../src/shared/campos.js';
import { cpf } from '../public/js/numeros.js';
test('CPF exige texto com exatamente 11 dígitos, sem normalizar pontuação',()=>{
 for(const name of ['cpf','cpf_cliente']){
  const f={name,label:'CPF',type:'text',required:true,max:11};
  assert.equal(campoValor(f,'01234567890'),'01234567890');
  for(const value of ['012.345.678-90','0123456789a','0123456789','012345678901',' 01234567890',12345678901])assert.throws(()=>campoValor(f,value),undefined,String(value));
 }
 assert.equal(cpf('01234567890'),'01234567890');
 const model={fields:[modelos.propostas.fields.find(f=>f.name==='participantes')]};
 assert.throws(()=>validar(model,{participantes:[{cpf_cliente:'0123456789a',papel:'TITULAR',renda_comprometida:1}]}));
});
