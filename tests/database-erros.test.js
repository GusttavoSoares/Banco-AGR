import test from 'node:test';import assert from 'node:assert/strict';
import { erroPSQL } from '../src/config/database.js';
test('o backend preserva SQLSTATE e mensagem técnica sem expor SQL ou dados',()=>{
 const error=erroPSQL('psql:<stdin>:1: ERROR:  42883: function agr_saldo(integer, integer, date) does not exist\nLINE 1: SELECT dados_privados\nDETAIL: cpf=12345678901');
 assert.equal(error.sqlstate,'42883');assert.match(error.message,/agr_saldo/);assert(!error.message.includes('dados_privados'));assert(!error.message.includes('12345678901'));
 assert.match(erroPSQL('ERRO:  42601: erro de sintaxe em ou próximo a ":"').message,/42601/);
});
