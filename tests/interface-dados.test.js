import test from 'node:test';
import assert from 'node:assert/strict';
import {parseNumero,cpf,digits,cents} from '../public/js/numeros.js';
test('valores brasileiros e decimais são convertidos sem perder centavos',()=>{
 for(const [value,expected] of [['1.500,00',1500],['250,75',250.75],['R$ 12.500,90',12500.9],['1500.25',1500.25],['1.500',1500],['0,00',0]])assert.equal(parseNumero(value,true),expected,value);
 assert.equal(parseNumero('0.033'),.033);assert.equal(parseNumero('1,5'),1.5);
 assert.equal(parseNumero(''),null);assert(Number.isNaN(parseNumero('12.34.56',true)));assert(Number.isNaN(parseNumero('1,2,3',true)));assert(Number.isNaN(parseNumero('abc',true)));
 assert.equal(cents(.1)+cents(.2),cents(.3));
});
test('CPF é exibido sem máscara e preserva zeros iniciais',()=>{
 assert.equal(cpf('01234567890'),'01234567890');
});
