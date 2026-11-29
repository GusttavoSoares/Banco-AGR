
BEGIN;

-- =====================================================
-- 1. CARTORIO (30)
-- =====================================================

INSERT INTO Cartorio (CNS, nome, municipio, endereco, uf) VALUES
('000001','Cartorio Central','Sao Paulo','Rua Augusta, 100','SP'),
('000002','Cartorio Norte','Campinas','Rua das Flores, 200','SP'),
('000003','Cartorio Sul','Santos','Av. Brasil, 300','SP'),
('000004','Cartorio Leste','Sorocaba','Rua Central, 400','SP'),
('000005','Cartorio Oeste','Ribeirao Preto','Rua XV de Novembro, 500','SP'),
('000006','Cartorio Curitiba','Curitiba','Rua das Araucarias, 600','PR'),
('000007','Cartorio Londrina','Londrina','Av. Brasil, 700','PR'),
('000008','Cartorio Maringa','Maringa','Rua Parana, 800','PR'),
('000009','Cartorio Rio','Rio de Janeiro','Rua Copacabana, 900','RJ'),
('000010','Cartorio Niteroi','Niteroi','Rua Atlantica, 1000','RJ'),
('000011','Cartorio Belo Horizonte','Belo Horizonte','Av. Afonso Pena, 1100','MG'),
('000012','Cartorio Uberlandia','Uberlandia','Rua Minas Gerais, 1200','MG'),
('000013','Cartorio Porto Alegre','Porto Alegre','Rua dos Andradas, 1300','RS'),
('000014','Cartorio Caxias','Caxias do Sul','Rua Flores da Cunha, 1400','RS'),
('000015','Cartorio Florianopolis','Florianopolis','Av. Beira Mar, 1500','SC'),
('000016','Cartorio Joinville','Joinville','Rua Joinville, 1600','SC'),
('000017','Cartorio Salvador','Salvador','Av. Oceano, 1700','BA'),
('000018','Cartorio Recife','Recife','Rua Recife, 1800','PE'),
('000019','Cartorio Fortaleza','Fortaleza','Av. Ceara, 1900','CE'),
('000020','Cartorio Goiania','Goiania','Rua Goias, 2000','GO'),
('000021','Cartorio Brasilia','Brasilia','Setor Central, 2100','DF'),
('000022','Cartorio Belem','Belem','Rua Para, 2200','PA'),
('000023','Cartorio Manaus','Manaus','Av. Amazonas, 2300','AM'),
('000024','Cartorio Natal','Natal','Rua Potiguar, 2400','RN'),
('000025','Cartorio Joao Pessoa','Joao Pessoa','Av. Paraiba, 2500','PB'),
('000026','Cartorio Maceio','Maceio','Rua Alagoas, 2600','AL'),
('000027','Cartorio Aracaju','Aracaju','Av. Sergipe, 2700','SE'),
('000028','Cartorio Vitoria','Vitoria','Rua Capixaba, 2800','ES'),
('000029','Cartorio Cuiaba','Cuiaba','Av. Mato Grosso, 2900','MT'),
('000030','Cartorio Campo Grande','Campo Grande','Rua Pantanal, 3000','MS');


-- =====================================================
-- 2. AGENCIA (30)
-- =====================================================

INSERT INTO Agencia (codigo, nome, endereco) VALUES
(1,'Agencia Centro SP','Rua Sao Bento, 100'),
(2,'Agencia Paulista','Av. Paulista, 200'),
(3,'Agencia Campinas','Rua Barao, 300'),
(4,'Agencia Santos','Av. Ana Costa, 400'),
(5,'Agencia Sorocaba','Rua Central, 500'),
(6,'Agencia Curitiba','Rua XV de Novembro, 600'),
(7,'Agencia Londrina','Av. Higienopolis, 700'),
(8,'Agencia Maringa','Rua Parana, 800'),
(9,'Agencia Rio Centro','Av. Rio Branco, 900'),
(10,'Agencia Niteroi','Rua da Praia, 1000'),
(11,'Agencia BH Centro','Av. Afonso Pena, 1100'),
(12,'Agencia Uberlandia','Rua Minas, 1200'),
(13,'Agencia Porto Alegre','Rua Andradas, 1300'),
(14,'Agencia Caxias','Av. Italia, 1400'),
(15,'Agencia Florianopolis','Rua Bocaiuva, 1500'),
(16,'Agencia Joinville','Rua das Palmeiras, 1600'),
(17,'Agencia Salvador','Av. Sete de Setembro, 1700'),
(18,'Agencia Recife','Rua do Sol, 1800'),
(19,'Agencia Fortaleza','Av. Beira Mar, 1900'),
(20,'Agencia Goiania','Av. Goias, 2000'),
(21,'Agencia Brasilia','Setor Comercial, 2100'),
(22,'Agencia Belem','Rua das Mangueiras, 2200'),
(23,'Agencia Manaus','Av. Eduardo Ribeiro, 2300'),
(24,'Agencia Natal','Rua Potengi, 2400'),
(25,'Agencia Joao Pessoa','Av. Epitacio Pessoa, 2500'),
(26,'Agencia Maceio','Rua Alagoas, 2600'),
(27,'Agencia Aracaju','Av. Ivo do Prado, 2700'),
(28,'Agencia Vitoria','Rua da Penha, 2800'),
(29,'Agencia Cuiaba','Av. Getulio Vargas, 2900'),
(30,'Agencia Campo Grande','Rua Mato Grosso, 3000');


-- =====================================================
-- 3. FUNCIONARIO (30)
-- =====================================================

INSERT INTO Funcionario (
    matricula, cpf, nome, cargo,
    email_institucional, codigo_agencia
) VALUES
(1,'30000000001','Carlos Almeida','Gerente','carlos@banco.com.br',1),
(2,'30000000002','Mariana Souza','Analista de Credito','mariana@banco.com.br',2),
(3,'30000000003','Joao Pereira','Avaliador','joao@banco.com.br',3),
(4,'30000000004','Ana Oliveira','Supervisora','ana@banco.com.br',4),
(5,'30000000005','Pedro Santos','Atendente','pedro@banco.com.br',5),
(6,'30000000006','Julia Costa','Gerente','julia@banco.com.br',6),
(7,'30000000007','Lucas Ferreira','Analista de Credito','lucas@banco.com.br',7),
(8,'30000000008','Beatriz Lima','Avaliadora','beatriz@banco.com.br',8),
(9,'30000000009','Rafael Gomes','Supervisor','rafael@banco.com.br',9),
(10,'30000000010','Camila Ribeiro','Atendente','camila@banco.com.br',10),
(11,'30000000011','Felipe Martins','Gerente','felipe@banco.com.br',11),
(12,'30000000012','Larissa Rocha','Analista de Credito','larissa@banco.com.br',12),
(13,'30000000013','Bruno Alves','Avaliador','bruno@banco.com.br',13),
(14,'30000000014','Amanda Carvalho','Supervisora','amanda@banco.com.br',14),
(15,'30000000015','Gabriel Araujo','Atendente','gabriel@banco.com.br',15),
(16,'30000000016','Isabela Barbosa','Gerente','isabela@banco.com.br',16),
(17,'30000000017','Thiago Nunes','Analista de Credito','thiago@banco.com.br',17),
(18,'30000000018','Leticia Moreira','Avaliadora','leticia@banco.com.br',18),
(19,'30000000019','Diego Cardoso','Supervisor','diego@banco.com.br',19),
(20,'30000000020','Fernanda Dias','Atendente','fernanda@banco.com.br',20),
(21,'30000000021','Rodrigo Teixeira','Gerente','rodrigo@banco.com.br',21),
(22,'30000000022','Patricia Mendes','Analista de Credito','patricia@banco.com.br',22),
(23,'30000000023','Eduardo Freitas','Avaliador','eduardo@banco.com.br',23),
(24,'30000000024','Vanessa Castro','Supervisora','vanessa@banco.com.br',24),
(25,'30000000025','Gustavo Pinto','Atendente','gustavo@banco.com.br',25),
(26,'30000000026','Renata Lopes','Gerente','renata@banco.com.br',26),
(27,'30000000027','Marcelo Ramos','Analista de Credito','marcelo@banco.com.br',27),
(28,'30000000028','Bianca Melo','Avaliadora','bianca@banco.com.br',28),
(29,'30000000029','Andre Batista','Supervisor','andre@banco.com.br',29),
(30,'30000000030','Priscila Moura','Atendente','priscila@banco.com.br',30);


-- =====================================================
-- 4. CLIENTE (30)
-- =====================================================

INSERT INTO Cliente (
    cpf, email, nome, data_nascimento, profissao,
    renda_mensal, estado_civil, telefone,
    endereco, codigo_agencia
) VALUES
('20000000001','cliente01@email.com','Roberto Silva','1985-03-12','Engenheiro',8500,'Casado','11990000001','Rua A, 101',1),
('20000000002','cliente02@email.com','Paula Mendes','1990-07-22','Professora',5200,'Solteiro','11990000002','Rua B, 102',2),
('20000000003','cliente03@email.com','Ricardo Souza','1982-11-05','Medico',12000,'Casado','11990000003','Rua C, 103',3),
('20000000004','cliente04@email.com','Carolina Lima','1993-01-18','Advogada',7800,'Solteiro','11990000004','Rua D, 104',4),
('20000000005','cliente05@email.com','Marcos Costa','1988-09-30','Administrador',6500,'Divorciado','11990000005','Rua E, 105',5),
('20000000006','cliente06@email.com','Aline Ferreira','1991-04-14','Arquiteta',7200,'Casado','11990000006','Rua F, 106',6),
('20000000007','cliente07@email.com','Daniel Oliveira','1980-06-25','Contador',9000,'Casado','11990000007','Rua G, 107',7),
('20000000008','cliente08@email.com','Sabrina Alves','1995-02-10','Enfermeira',4800,'Solteiro','11990000008','Rua H, 108',8),
('20000000009','cliente09@email.com','Henrique Santos','1987-12-03','Empresario',15000,'Casado','11990000009','Rua I, 109',9),
('20000000010','cliente10@email.com','Natalia Rocha','1992-08-19','Analista de Sistemas',8200,'Solteiro','11990000010','Rua J, 110',10),
('20000000011','cliente11@email.com','Fernando Ribeiro','1984-05-16','Engenheiro',9500,'Casado','11990000011','Rua K, 111',11),
('20000000012','cliente12@email.com','Juliana Gomes','1989-10-27','Professora',5500,'Divorciado','11990000012','Rua L, 112',12),
('20000000013','cliente13@email.com','Leonardo Martins','1981-03-09','Medico',14000,'Casado','11990000013','Rua M, 113',13),
('20000000014','cliente14@email.com','Tatiana Carvalho','1994-06-21','Advogada',7600,'Solteiro','11990000014','Rua N, 114',14),
('20000000015','cliente15@email.com','Vinicius Araujo','1986-09-11','Administrador',6800,'Casado','11990000015','Rua O, 115',15),
('20000000016','cliente16@email.com','Monica Barbosa','1990-12-17','Arquiteta',7400,'Solteiro','11990000016','Rua P, 116',16),
('20000000017','cliente17@email.com','Caio Nunes','1983-02-28','Contador',8800,'Casado','11990000017','Rua Q, 117',17),
('20000000018','cliente18@email.com','Debora Moreira','1996-07-13','Enfermeira',5000,'Solteiro','11990000018','Rua R, 118',18),
('20000000019','cliente19@email.com','Samuel Cardoso','1985-11-23','Empresario',16000,'Casado','11990000019','Rua S, 119',19),
('20000000020','cliente20@email.com','Elaine Dias','1991-04-08','Analista de Sistemas',8500,'Separado','11990000020','Rua T, 120',20),
('20000000021','cliente21@email.com','Otavio Teixeira','1982-08-15','Engenheiro',9200,'Casado','11990000021','Rua U, 121',21),
('20000000022','cliente22@email.com','Silvia Mendes','1988-01-29','Professora',5300,'Solteiro','11990000022','Rua V, 122',22),
('20000000023','cliente23@email.com','Alexandre Freitas','1979-05-20','Medico',13500,'Viúva','11990000023','Rua W, 123',23),
('20000000024','cliente24@email.com','Cristina Castro','1993-09-06','Advogada',7900,'Casado','11990000024','Rua X, 124',24),
('20000000025','cliente25@email.com','Murilo Pinto','1987-12-14','Administrador',6700,'Solteiro','11990000025','Rua Y, 125',25),
('20000000026','cliente26@email.com','Raquel Lopes','1992-03-31','Arquiteta',7300,'Casado','11990000026','Rua Z, 126',26),
('20000000027','cliente27@email.com','Sergio Ramos','1980-10-12','Contador',8900,'Divorciado','11990000027','Rua AA, 127',27),
('20000000028','cliente28@email.com','Flavia Melo','1995-06-04','Enfermeira',4900,'Solteiro','11990000028','Rua AB, 128',28),
('20000000029','cliente29@email.com','Antonio Batista','1984-02-19','Empresario',14500,'Casado','11990000029','Rua AC, 129',29),
('20000000030','cliente30@email.com','Luciana Moura','1990-11-25','Analista de Sistemas',8100,'Solteiro','11990000030','Rua AD, 130',30);


-- =====================================================
-- 5. IMOVEL (60)
-- =====================================================

INSERT INTO Imovel (
    id, matricula, endereco, area_construida,
    condicao, habitabilidade, cns_cartorio
) VALUES
(1,10001,'Rua das Acacias, 101',120,'NOVO',TRUE,'000001'),
(2,10002,'Rua das Flores, 102',95,'USADO',TRUE,'000002'),
(3,10003,'Av. Brasil, 103',150,'NOVO',TRUE,'000003'),
(4,10004,'Rua Central, 104',110,'USADO',TRUE,'000004'),
(5,10005,'Rua das Palmeiras, 105',130,'NOVO',TRUE,'000005'),
(6,10006,'Rua Curitiba, 106',100,'USADO',TRUE,'000006'),
(7,10007,'Av. Parana, 107',140,'NOVO',TRUE,'000007'),
(8,10008,'Rua Maringa, 108',90,'USADO',TRUE,'000008'),
(9,10009,'Rua Copacabana, 109',160,'NOVO',TRUE,'000009'),
(10,10010,'Rua Niteroi, 110',115,'USADO',TRUE,'000010'),
(11,10011,'Av. Minas Gerais, 111',125,'NOVO',TRUE,'000011'),
(12,10012,'Rua Uberlandia, 112',105,'USADO',TRUE,'000012'),
(13,10013,'Rua Porto Alegre, 113',135,'NOVO',TRUE,'000013'),
(14,10014,'Rua Caxias, 114',100,'USADO',TRUE,'000014'),
(15,10015,'Av. Florianopolis, 115',145,'NOVO',TRUE,'000015'),
(16,10016,'Rua Joinville, 116',110,'USADO',TRUE,'000016'),
(17,10017,'Rua Salvador, 117',155,'NOVO',TRUE,'000017'),
(18,10018,'Av. Recife, 118',95,'USADO',TRUE,'000018'),
(19,10019,'Rua Fortaleza, 119',125,'NOVO',TRUE,'000019'),
(20,10020,'Rua Goiania, 120',115,'USADO',TRUE,'000020'),
(21,10021,'Av. Brasilia, 121',150,'NOVO',TRUE,'000021'),
(22,10022,'Rua Belem, 122',100,'USADO',TRUE,'000022'),
(23,10023,'Rua Manaus, 123',130,'NOVO',TRUE,'000023'),
(24,10024,'Av. Natal, 124',105,'USADO',TRUE,'000024'),
(25,10025,'Rua Joao Pessoa, 125',140,'NOVO',TRUE,'000025'),
(26,10026,'Rua Maceio, 126',90,'USADO',TRUE,'000026'),
(27,10027,'Av. Aracaju, 127',135,'NOVO',TRUE,'000027'),
(28,10028,'Rua Vitoria, 128',110,'USADO',TRUE,'000028'),
(29,10029,'Rua Cuiaba, 129',145,'NOVO',TRUE,'000029'),
(30,10030,'Av. Campo Grande, 130',120,'USADO',TRUE,'000030'),
(31,10031,'Rua dos Pinheiros, 131',65,'NOVO',TRUE,'000001'),
(32,10032,'Av. Paulista, 132',75,'USADO',TRUE,'000002'),
(33,10033,'Rua Augusta, 133',80,'NOVO',TRUE,'000003'),
(34,10034,'Rua Bela Vista, 134',60,'USADO',TRUE,'000004'),
(35,10035,'Av. Independencia, 135',85,'NOVO',TRUE,'000005'),
(36,10036,'Rua das Araucarias, 136',70,'USADO',TRUE,'000006'),
(37,10037,'Av. Higienopolis, 137',90,'NOVO',TRUE,'000007'),
(38,10038,'Rua Parana, 138',55,'USADO',TRUE,'000008'),
(39,10039,'Av. Atlantica, 139',95,'NOVO',TRUE,'000009'),
(40,10040,'Rua Ipanema, 140',72,'USADO',TRUE,'000010'),
(41,10041,'Av. Afonso Pena, 141',88,'NOVO',TRUE,'000011'),
(42,10042,'Rua Minas, 142',62,'USADO',TRUE,'000012'),
(43,10043,'Rua Andradas, 143',78,'NOVO',TRUE,'000013'),
(44,10044,'Av. Italia, 144',68,'USADO',TRUE,'000014'),
(45,10045,'Rua Bocaiuva, 145',92,'NOVO',TRUE,'000015'),
(46,10046,'Rua das Palmeiras, 146',58,'USADO',TRUE,'000016'),
(47,10047,'Av. Sete de Setembro, 147',82,'NOVO',TRUE,'000017'),
(48,10048,'Rua do Sol, 148',64,'USADO',TRUE,'000018'),
(49,10049,'Av. Beira Mar, 149',96,'NOVO',TRUE,'000019'),
(50,10050,'Rua Goias, 150',74,'USADO',TRUE,'000020'),
(51,10051,'Setor Comercial, 151',86,'NOVO',TRUE,'000021'),
(52,10052,'Rua das Mangueiras, 152',56,'USADO',TRUE,'000022'),
(53,10053,'Av. Eduardo Ribeiro, 153',91,'NOVO',TRUE,'000023'),
(54,10054,'Rua Potengi, 154',66,'USADO',TRUE,'000024'),
(55,10055,'Av. Epitacio Pessoa, 155',89,'NOVO',TRUE,'000025'),
(56,10056,'Rua Alagoas, 156',61,'USADO',TRUE,'000026'),
(57,10057,'Av. Ivo do Prado, 157',83,'NOVO',TRUE,'000027'),
(58,10058,'Rua da Penha, 158',69,'USADO',TRUE,'000028'),
(59,10059,'Av. Getulio Vargas, 159',94,'NOVO',TRUE,'000029'),
(60,10060,'Rua Pantanal, 160',73,'USADO',TRUE,'000030');


-- =====================================================
-- 6. CASA (30)
-- =====================================================

INSERT INTO Casa (
    id_imovel, area_terreno, qtd_pavimento, possui_quintal
) VALUES
(1,200,2,TRUE),(2,180,1,TRUE),(3,250,2,TRUE),
(4,190,1,FALSE),(5,220,2,TRUE),(6,175,1,TRUE),
(7,240,2,TRUE),(8,160,1,FALSE),(9,300,2,TRUE),
(10,185,1,TRUE),(11,230,2,TRUE),(12,170,1,FALSE),
(13,260,2,TRUE),(14,195,1,TRUE),(15,280,2,TRUE),
(16,180,1,FALSE),(17,250,2,TRUE),(18,165,1,TRUE),
(19,225,2,TRUE),(20,190,1,FALSE),(21,270,2,TRUE),
(22,175,1,TRUE),(23,245,2,TRUE),(24,160,1,FALSE),
(25,290,2,TRUE),(26,185,1,TRUE),(27,255,2,TRUE),
(28,195,1,FALSE),(29,275,2,TRUE),(30,200,1,TRUE);


-- =====================================================
-- 7. APARTAMENTO (30)
-- =====================================================

INSERT INTO Apartamento (
    id_imovel, numero_unidade, andar,
    nome_condominio, valor_condominio, qtd_vagas
) VALUES
(31,101,1,'Residencial Primavera',450,1),
(32,202,2,'Residencial das Flores',500,1),
(33,303,3,'Edificio Central',550,2),
(34,104,1,'Condominio Bela Vista',400,1),
(35,205,2,'Residencial Horizonte',600,2),
(36,306,3,'Edificio Parana',480,1),
(37,107,1,'Residencial Jardim',520,2),
(38,208,2,'Condominio Maringa',430,1),
(39,309,3,'Edificio Copacabana',750,2),
(40,110,1,'Residencial Ipanema',680,1),
(41,211,2,'Condominio Minas',490,1),
(42,312,3,'Residencial Uberlandia',460,2),
(43,113,1,'Edificio Porto Alegre',530,1),
(44,214,2,'Residencial Caxias',420,1),
(45,315,3,'Condominio Florianopolis',700,2),
(46,116,1,'Edificio Joinville',450,1),
(47,217,2,'Residencial Salvador',560,2),
(48,318,3,'Condominio Recife',470,1),
(49,119,1,'Edificio Fortaleza',650,2),
(50,220,2,'Residencial Goiania',510,1),
(51,321,3,'Condominio Brasilia',720,2),
(52,122,1,'Edificio Belem',410,1),
(53,223,2,'Residencial Manaus',480,1),
(54,324,3,'Condominio Natal',440,2),
(55,125,1,'Edificio Joao Pessoa',500,1),
(56,226,2,'Residencial Maceio',460,1),
(57,327,3,'Condominio Aracaju',430,2),
(58,128,1,'Edificio Vitoria',550,1),
(59,229,2,'Residencial Cuiaba',590,2),
(60,330,3,'Condominio Campo Grande',470,1);


-- =====================================================
-- 8. PROPOSTA (30)
-- =====================================================

INSERT INTO Proposta (
    id, data_abertura, valor_solicitado,
    valor_imovel_informado, prazo_desejado,
    situacao, id_imovel, agencia_codigo
) VALUES
(1,'2024-01-10',120000,180000,240,'APROVADA',1,1),
(2,'2024-01-15',130000,190000,240,'APROVADA',2,2),
(3,'2024-01-20',140000,200000,300,'APROVADA',3,3),
(4,'2024-01-25',110000,170000,240,'APROVADA',4,4),
(5,'2024-02-01',150000,220000,300,'APROVADA',5,5),
(6,'2024-02-05',125000,185000,240,'APROVADA',6,6),
(7,'2024-02-10',135000,195000,300,'APROVADA',7,7),
(8,'2024-02-15',100000,160000,240,'APROVADA',8,8),
(9,'2024-02-20',160000,240000,300,'APROVADA',9,9),
(10,'2024-02-25',115000,175000,240,'APROVADA',10,10),
(11,'2024-03-01',145000,210000,300,'APROVADA',11,11),
(12,'2024-03-05',105000,165000,240,'APROVADA',12,12),
(13,'2024-03-10',155000,230000,300,'APROVADA',13,13),
(14,'2024-03-15',120000,180000,240,'APROVADA',14,14),
(15,'2024-03-20',170000,250000,300,'APROVADA',15,15),
(16,'2024-03-25',110000,170000,240,'APROVADA',16,16),
(17,'2024-04-01',140000,205000,300,'APROVADA',17,17),
(18,'2024-04-05',100000,160000,240,'APROVADA',18,18),
(19,'2024-04-10',165000,245000,300,'APROVADA',19,19),
(20,'2024-04-15',125000,185000,240,'APROVADA',20,20),
(21,'2024-04-20',150000,220000,300,'APROVADA',21,21),
(22,'2024-04-25',105000,165000,240,'APROVADA',22,22),
(23,'2024-05-01',155000,230000,300,'APROVADA',23,23),
(24,'2024-05-05',115000,175000,240,'APROVADA',24,24),
(25,'2024-05-10',175000,260000,300,'APROVADA',25,25),
(26,'2024-05-15',110000,170000,240,'APROVADA',26,26),
(27,'2024-05-20',145000,210000,300,'APROVADA',27,27),
(28,'2024-05-25',100000,160000,240,'APROVADA',28,28),
(29,'2024-06-01',160000,240000,300,'APROVADA',29,29),
(30,'2024-06-05',120000,180000,240,'APROVADA',30,30);


-- =====================================================
-- 9. PARTICIPA (30)
-- =====================================================

INSERT INTO Participa (
    id_proposta, cpf_cliente, papel, renda_comprometida
) VALUES
(1,'20000000001','TITULAR',2550),
(2,'20000000002','TITULAR',1560),
(3,'20000000003','TITULAR',3600),
(4,'20000000004','TITULAR',2340),
(5,'20000000005','TITULAR',1950),
(6,'20000000006','TITULAR',2160),
(7,'20000000007','TITULAR',2700),
(8,'20000000008','TITULAR',1440),
(9,'20000000009','TITULAR',4500),
(10,'20000000010','TITULAR',2460),
(11,'20000000011','TITULAR',2850),
(12,'20000000012','TITULAR',1650),
(13,'20000000013','TITULAR',4200),
(14,'20000000014','TITULAR',2280),
(15,'20000000015','TITULAR',2040),
(16,'20000000016','TITULAR',2220),
(17,'20000000017','TITULAR',2640),
(18,'20000000018','TITULAR',1500),
(19,'20000000019','TITULAR',4800),
(20,'20000000020','TITULAR',2550),
(21,'20000000021','TITULAR',2760),
(22,'20000000022','TITULAR',1590),
(23,'20000000023','TITULAR',4050),
(24,'20000000024','TITULAR',2370),
(25,'20000000025','TITULAR',2010),
(26,'20000000026','TITULAR',2190),
(27,'20000000027','TITULAR',2670),
(28,'20000000028','TITULAR',1470),
(29,'20000000029','TITULAR',4350),
(30,'20000000030','TITULAR',2430);


-- =====================================================
-- 10. ANALISE_DE_CREDITO (30)
-- =====================================================

INSERT INTO Analise_de_credito (
    id, limite_aprovado, data,
    taxa_mensal_aprovada, prazo_aprovado,
    prazo_validade, perc_comprometimento,
    resultado, parecer, id_proposta,
    matricula_funcionario
) VALUES
(1,120000,'2024-02-01',0.65,240,'2025-02-01',30,TRUE,'Renda compativel com o financiamento.',1,1),
(2,130000,'2024-02-02',0.70,240,'2025-02-02',30,TRUE,'Credito aprovado.',2,2),
(3,140000,'2024-02-03',0.68,300,'2025-02-03',30,TRUE,'Capacidade financeira adequada.',3,3),
(4,110000,'2024-02-04',0.72,240,'2025-02-04',30,TRUE,'Documentacao financeira aprovada.',4,4),
(5,150000,'2024-02-05',0.69,300,'2025-02-05',30,TRUE,'Renda suficiente.',5,5),
(6,125000,'2024-02-06',0.65,240,'2025-02-06',30,TRUE,'Credito aprovado.',6,6),
(7,135000,'2024-02-07',0.71,300,'2025-02-07',30,TRUE,'Capacidade de pagamento adequada.',7,7),
(8,100000,'2024-02-08',0.68,240,'2025-02-08',30,TRUE,'Analise financeira favoravel.',8,8),
(9,160000,'2024-02-09',0.70,300,'2025-02-09',30,TRUE,'Credito aprovado.',9,9),
(10,115000,'2024-02-10',0.67,240,'2025-02-10',30,TRUE,'Renda compativel.',10,10),
(11,145000,'2024-02-11',0.69,300,'2025-02-11',30,TRUE,'Limite aprovado.',11,11),
(12,105000,'2024-02-12',0.72,240,'2025-02-12',30,TRUE,'Credito aprovado.',12,12),
(13,155000,'2024-02-13',0.65,300,'2025-02-13',30,TRUE,'Capacidade financeira adequada.',13,13),
(14,120000,'2024-02-14',0.70,240,'2025-02-14',30,TRUE,'Renda compativel.',14,14),
(15,170000,'2024-02-15',0.68,300,'2025-02-15',30,TRUE,'Credito aprovado.',15,15),
(16,110000,'2024-02-16',0.71,240,'2025-02-16',30,TRUE,'Analise favoravel.',16,16),
(17,140000,'2024-02-17',0.69,300,'2025-02-17',30,TRUE,'Limite aprovado.',17,17),
(18,100000,'2024-02-18',0.67,240,'2025-02-18',30,TRUE,'Renda compativel.',18,18),
(19,165000,'2024-02-19',0.70,300,'2025-02-19',30,TRUE,'Credito aprovado.',19,19),
(20,125000,'2024-02-20',0.68,240,'2025-02-20',30,TRUE,'Capacidade de pagamento adequada.',20,20),
(21,150000,'2024-02-21',0.65,300,'2025-02-21',30,TRUE,'Credito aprovado.',21,21),
(22,105000,'2024-02-22',0.71,240,'2025-02-22',30,TRUE,'Renda compativel.',22,22),
(23,155000,'2024-02-23',0.69,300,'2025-02-23',30,TRUE,'Analise financeira favoravel.',23,23),
(24,115000,'2024-02-24',0.67,240,'2025-02-24',30,TRUE,'Credito aprovado.',24,24),
(25,175000,'2024-02-25',0.70,300,'2025-02-25',30,TRUE,'Limite aprovado.',25,25),
(26,110000,'2024-02-26',0.68,240,'2025-02-26',30,TRUE,'Renda suficiente.',26,26),
(27,145000,'2024-02-27',0.71,300,'2025-02-27',30,TRUE,'Credito aprovado.',27,27),
(28,100000,'2024-02-28',0.69,240,'2025-02-28',30,TRUE,'Analise favoravel.',28,28),
(29,160000,'2024-02-29',0.67,300,'2025-03-01',30,TRUE,'Capacidade financeira adequada.',29,29),
(30,120000,'2024-03-01',0.70,240,'2025-03-01',30,TRUE,'Credito aprovado.',30,30);


-- =====================================================
-- 11. AVALIACAO (30)
-- =====================================================

INSERT INTO Avaliacao (
    id, data, prazo_validade, valor_avaliado,
    parecer_tecnico, parecer, resultado,
    id_proposta, matricula_funcionario
) VALUES
(1,'2024-02-01','2025-02-01',180000,TRUE,'Imovel em otimas condicoes.', 'APTO',1,1),
(2,'2024-02-02','2025-02-02',190000,TRUE,'Estrutura adequada.', 'APTO',2,2),
(3,'2024-02-03','2025-02-03',200000,TRUE,'Imovel aprovado tecnicamente.', 'APTO',3,3),
(4,'2024-02-04','2025-02-04',170000,TRUE,'Boa conservacao.', 'APTO',4,4),
(5,'2024-02-05','2025-02-05',220000,TRUE,'Instalacoes adequadas.', 'APTO',5,5),
(6,'2024-02-06','2025-02-06',185000,TRUE,'Imovel em boas condicoes.', 'APTO',6,6),
(7,'2024-02-07','2025-02-07',195000,TRUE,'Estrutura conservada.', 'APTO',7,7),
(8,'2024-02-08','2025-02-08',160000,TRUE,'Avaliacao favoravel.', 'APTO',8,8),
(9,'2024-02-09','2025-02-09',240000,TRUE,'Imovel aprovado.', 'APTO',9,9),
(10,'2024-02-10','2025-02-10',175000,TRUE,'Boa estrutura.', 'APTO',10,10),
(11,'2024-02-11','2025-02-11',210000,TRUE,'Condicoes adequadas.', 'APTO',11,11),
(12,'2024-02-12','2025-02-12',165000,TRUE,'Imovel aprovado.', 'APTO',12,12),
(13,'2024-02-13','2025-02-13',230000,TRUE,'Boa conservacao.', 'APTO',13,13),
(14,'2024-02-14','2025-02-14',180000,TRUE,'Avaliacao favoravel.', 'APTO',14,14),
(15,'2024-02-15','2025-02-15',250000,TRUE,'Estrutura adequada.', 'APTO',15,15),
(16,'2024-02-16','2025-02-16',170000,TRUE,'Imovel em boas condicoes.', 'APTO',16,16),
(17,'2024-02-17','2025-02-17',205000,TRUE,'Aprovado tecnicamente.', 'APTO',17,17),
(18,'2024-02-18','2025-02-18',160000,TRUE,'Boa conservacao.', 'APTO',18,18),
(19,'2024-02-19','2025-02-19',245000,TRUE,'Estrutura adequada.', 'APTO',19,19),
(20,'2024-02-20','2025-02-20',185000,TRUE,'Imovel aprovado.', 'APTO',20,20),
(21,'2024-02-21','2025-02-21',220000,TRUE,'Avaliacao favoravel.', 'APTO',21,21),
(22,'2024-02-22','2025-02-22',165000,TRUE,'Boa estrutura.', 'APTO',22,22),
(23,'2024-02-23','2025-02-23',230000,TRUE,'Imovel em boas condicoes.', 'APTO',23,23),
(24,'2024-02-24','2025-02-24',175000,TRUE,'Aprovado tecnicamente.', 'APTO',24,24),
(25,'2024-02-25','2025-02-25',260000,TRUE,'Estrutura conservada.', 'APTO',25,25),
(26,'2024-02-26','2025-02-26',170000,TRUE,'Avaliacao favoravel.', 'APTO',26,26),
(27,'2024-02-27','2025-02-27',210000,TRUE,'Imovel aprovado.', 'APTO',27,27),
(28,'2024-02-28','2025-02-28',160000,TRUE,'Boa conservacao.', 'APTO',28,28),
(29,'2024-02-29','2025-02-28',240000,TRUE,'Estrutura adequada.', 'APTO',29,29),
(30,'2024-03-01','2025-03-01',180000,TRUE,'Aprovado tecnicamente.', 'APTO',30,30);


-- =====================================================
-- 12. CONTRATO (30)
-- =====================================================

INSERT INTO Contrato (
    numero, situacao_formal, taxa_mora_diaria,
    perc_multa, data_assinatura, qtd_parcelas,
    valor_contratado, sistema_amortizacao,
    taxa_juros_anual, matricula_funcionario,
    id_proposta, id_analise, id_avaliacao
) VALUES
(1,'ASSINADO',0.033,2,'2024-03-01',12,120000,'PRICE',8.5,1,1,1,1),
(2,'ASSINADO',0.033,2,'2024-03-02',12,130000,'SAC',8.7,2,2,2,2),
(3,'ASSINADO',0.033,2,'2024-03-03',12,140000,'PRICE',8.6,3,3,3,3),
(4,'ASSINADO',0.033,2,'2024-03-04',12,110000,'SAC',8.8,4,4,4,4),
(5,'ASSINADO',0.033,2,'2024-03-05',12,150000,'PRICE',8.9,5,5,5,5),
(6,'ASSINADO',0.033,2,'2024-03-06',12,125000,'SAC',8.5,6,6,6,6),
(7,'ASSINADO',0.033,2,'2024-03-07',12,135000,'PRICE',8.7,7,7,7,7),
(8,'ASSINADO',0.033,2,'2024-03-08',12,100000,'SAC',8.6,8,8,8,8),
(9,'ASSINADO',0.033,2,'2024-03-09',12,160000,'PRICE',8.8,9,9,9,9),
(10,'ASSINADO',0.033,2,'2024-03-10',12,115000,'SAC',8.5,10,10,10,10),
(11,'ASSINADO',0.033,2,'2024-03-11',12,145000,'PRICE',8.7,11,11,11,11),
(12,'ASSINADO',0.033,2,'2024-03-12',12,105000,'SAC',8.6,12,12,12,12),
(13,'ASSINADO',0.033,2,'2024-03-13',12,155000,'PRICE',8.9,13,13,13,13),
(14,'ASSINADO',0.033,2,'2024-03-14',12,120000,'SAC',8.5,14,14,14,14),
(15,'ASSINADO',0.033,2,'2024-03-15',12,170000,'PRICE',8.8,15,15,15,15),
(16,'ASSINADO',0.033,2,'2024-03-16',12,110000,'SAC',8.7,16,16,16,16),
(17,'ASSINADO',0.033,2,'2024-03-17',12,140000,'PRICE',8.6,17,17,17,17),
(18,'ASSINADO',0.033,2,'2024-03-18',12,100000,'SAC',8.5,18,18,18,18),
(19,'ASSINADO',0.033,2,'2024-03-19',12,165000,'PRICE',8.9,19,19,19,19),
(20,'ASSINADO',0.033,2,'2024-03-20',12,125000,'SAC',8.7,20,20,20,20),
(21,'ASSINADO',0.033,2,'2024-03-21',12,150000,'PRICE',8.6,21,21,21,21),
(22,'ASSINADO',0.033,2,'2024-03-22',12,105000,'SAC',8.8,22,22,22,22),
(23,'ASSINADO',0.033,2,'2024-03-23',12,155000,'PRICE',8.5,23,23,23,23),
(24,'ASSINADO',0.033,2,'2024-03-24',12,115000,'SAC',8.7,24,24,24,24),
(25,'ASSINADO',0.033,2,'2024-03-25',12,175000,'PRICE',8.9,25,25,25,25),
(26,'ASSINADO',0.033,2,'2024-03-26',12,110000,'SAC',8.6,26,26,26,26),
(27,'ASSINADO',0.033,2,'2024-03-27',12,145000,'PRICE',8.8,27,27,27,27),
(28,'ASSINADO',0.033,2,'2024-03-28',12,100000,'SAC',8.5,28,28,28,28),
(29,'ASSINADO',0.033,2,'2024-03-29',12,160000,'PRICE',8.7,29,29,29,29),
(30,'ASSINADO',0.033,2,'2024-03-30',12,120000,'SAC',8.6,30,30,30,30);


-- =====================================================
-- 13. REGISTRO (30)
-- =====================================================

INSERT INTO Registro (
    id, numero_registro, protocolo,
    data, cns_cartorio, numero_contrato
) VALUES
(1,50001,'PROTOCOLO-0001','2024-04-01','000001',1),
(2,50002,'PROTOCOLO-0002','2024-04-02','000002',2),
(3,50003,'PROTOCOLO-0003','2024-04-03','000003',3),
(4,50004,'PROTOCOLO-0004','2024-04-04','000004',4),
(5,50005,'PROTOCOLO-0005','2024-04-05','000005',5),
(6,50006,'PROTOCOLO-0006','2024-04-06','000006',6),
(7,50007,'PROTOCOLO-0007','2024-04-07','000007',7),
(8,50008,'PROTOCOLO-0008','2024-04-08','000008',8),
(9,50009,'PROTOCOLO-0009','2024-04-09','000009',9),
(10,50010,'PROTOCOLO-0010','2024-04-10','000010',10),
(11,50011,'PROTOCOLO-0011','2024-04-11','000011',11),
(12,50012,'PROTOCOLO-0012','2024-04-12','000012',12),
(13,50013,'PROTOCOLO-0013','2024-04-13','000013',13),
(14,50014,'PROTOCOLO-0014','2024-04-14','000014',14),
(15,50015,'PROTOCOLO-0015','2024-04-15','000015',15),
(16,50016,'PROTOCOLO-0016','2024-04-16','000016',16),
(17,50017,'PROTOCOLO-0017','2024-04-17','000017',17),
(18,50018,'PROTOCOLO-0018','2024-04-18','000018',18),
(19,50019,'PROTOCOLO-0019','2024-04-19','000019',19),
(20,50020,'PROTOCOLO-0020','2024-04-20','000020',20),
(21,50021,'PROTOCOLO-0021','2024-04-21','000021',21),
(22,50022,'PROTOCOLO-0022','2024-04-22','000022',22),
(23,50023,'PROTOCOLO-0023','2024-04-23','000023',23),
(24,50024,'PROTOCOLO-0024','2024-04-24','000024',24),
(25,50025,'PROTOCOLO-0025','2024-04-25','000025',25),
(26,50026,'PROTOCOLO-0026','2024-04-26','000026',26),
(27,50027,'PROTOCOLO-0027','2024-04-27','000027',27),
(28,50028,'PROTOCOLO-0028','2024-04-28','000028',28),
(29,50029,'PROTOCOLO-0029','2024-04-29','000029',29),
(30,50030,'PROTOCOLO-0030','2024-04-30','000030',30);


-- =====================================================
-- 14. PARCELA (30)
-- Uma parcela por contrato
-- =====================================================

INSERT INTO Parcela (
    numero, data_vencimento, valor_base,
    encargos, numero_contrato
) VALUES
(1,'2024-04-01',10000,100,1),
(1,'2024-04-02',10833.33,108.33,2),
(1,'2024-04-03',11666.67,116.67,3),
(1,'2024-04-04',9166.67,91.67,4),
(1,'2024-04-05',12500,125,5),
(1,'2024-04-06',10416.67,104.17,6),
(1,'2024-04-07',11250,112.50,7),
(1,'2024-04-08',8333.33,83.33,8),
(1,'2024-04-09',13333.33,133.33,9),
(1,'2024-04-10',9583.33,95.83,10),
(1,'2024-04-11',12083.33,120.83,11),
(1,'2024-04-12',8750,87.50,12),
(1,'2024-04-13',12916.67,129.17,13),
(1,'2024-04-14',10000,100,14),
(1,'2024-04-15',14166.67,141.67,15),
(1,'2024-04-16',9166.67,91.67,16),
(1,'2024-04-17',11666.67,116.67,17),
(1,'2024-04-18',8333.33,83.33,18),
(1,'2024-04-19',13750,137.50,19),
(1,'2024-04-20',10416.67,104.17,20),
(1,'2024-04-21',12500,125,21),
(1,'2024-04-22',8750,87.50,22),
(1,'2024-04-23',12916.67,129.17,23),
(1,'2024-04-24',9583.33,95.83,24),
(1,'2024-04-25',14583.33,145.83,25),
(1,'2024-04-26',9166.67,91.67,26),
(1,'2024-04-27',12083.33,120.83,27),
(1,'2024-04-28',8333.33,83.33,28),
(1,'2024-04-29',13333.33,133.33,29),
(1,'2024-04-30',10000,100,30);


-- =====================================================
-- 15. PAGAMENTO (30)
-- =====================================================

INSERT INTO Pagamento (
    id, data, valor_total, forma_pagamento,
    cpf_cliente, numero_contrato, referencia_bancaria
) VALUES
(1,'2024-04-01',10100,'Boleto','20000000001',1,'PAGAMENTO-0001'),
(2,'2024-04-02',10941.66,'Débito Automático','20000000002',2,'PAGAMENTO-0002'),
(3,'2024-04-03',11783.34,'Boleto','20000000003',3,'PAGAMENTO-0003'),
(4,'2024-04-04',9258.34,'Débito Automático','20000000004',4,'PAGAMENTO-0004'),
(5,'2024-04-05',12625,'Boleto','20000000005',5,'PAGAMENTO-0005'),
(6,'2024-04-06',10520.84,'Débito Automático','20000000006',6,'PAGAMENTO-0006'),
(7,'2024-04-07',11362.50,'Boleto','20000000007',7,'PAGAMENTO-0007'),
(8,'2024-04-08',8416.66,'Débito Automático','20000000008',8,'PAGAMENTO-0008'),
(9,'2024-04-09',13466.66,'Boleto','20000000009',9,'PAGAMENTO-0009'),
(10,'2024-04-10',9679.16,'Débito Automático','20000000010',10,'PAGAMENTO-0010'),
(11,'2024-04-11',12204.16,'Boleto','20000000011',11,'PAGAMENTO-0011'),
(12,'2024-04-12',8837.50,'Débito Automático','20000000012',12,'PAGAMENTO-0012'),
(13,'2024-04-13',13045.84,'Boleto','20000000013',13,'PAGAMENTO-0013'),
(14,'2024-04-14',10100,'Débito Automático','20000000014',14,'PAGAMENTO-0014'),
(15,'2024-04-15',14308.34,'Boleto','20000000015',15,'PAGAMENTO-0015'),
(16,'2024-04-16',9258.34,'Débito Automático','20000000016',16,'PAGAMENTO-0016'),
(17,'2024-04-17',11783.34,'Boleto','20000000017',17,'PAGAMENTO-0017'),
(18,'2024-04-18',8416.66,'Débito Automático','20000000018',18,'PAGAMENTO-0018'),
(19,'2024-04-19',13887.50,'Boleto','20000000019',19,'PAGAMENTO-0019'),
(20,'2024-04-20',10520.84,'Débito Automático','20000000020',20,'PAGAMENTO-0020'),
(21,'2024-04-21',12625,'Boleto','20000000021',21,'PAGAMENTO-0021'),
(22,'2024-04-22',8837.50,'Débito Automático','20000000022',22,'PAGAMENTO-0022'),
(23,'2024-04-23',13045.84,'Boleto','20000000023',23,'PAGAMENTO-0023'),
(24,'2024-04-24',9679.16,'Débito Automático','20000000024',24,'PAGAMENTO-0024'),
(25,'2024-04-25',14729.16,'Boleto','20000000025',25,'PAGAMENTO-0025'),
(26,'2024-04-26',9258.34,'Débito Automático','20000000026',26,'PAGAMENTO-0026'),
(27,'2024-04-27',12204.16,'Boleto','20000000027',27,'PAGAMENTO-0027'),
(28,'2024-04-28',8416.66,'Débito Automático','20000000028',28,'PAGAMENTO-0028'),
(29,'2024-04-29',13466.66,'Boleto','20000000029',29,'PAGAMENTO-0029'),
(30,'2024-04-30',10100,'Débito Automático','20000000030',30,'PAGAMENTO-0030');


-- =====================================================
-- 16. DISTRIBUI_SE_EM (30)
-- =====================================================

INSERT INTO Distribui_Se_Em (
    id_pagamento, numero_contrato,
    numero_parcela, valor_alocado
) VALUES
(1,1,1,10100),
(2,2,1,10941.66),
(3,3,1,11783.34),
(4,4,1,9258.34),
(5,5,1,12625),
(6,6,1,10520.84),
(7,7,1,11362.50),
(8,8,1,8416.66),
(9,9,1,13466.66),
(10,10,1,9679.16),
(11,11,1,12204.16),
(12,12,1,8837.50),
(13,13,1,13045.84),
(14,14,1,10100),
(15,15,1,14308.34),
(16,16,1,9258.34),
(17,17,1,11783.34),
(18,18,1,8416.66),
(19,19,1,13887.50),
(20,20,1,10520.84),
(21,21,1,12625),
(22,22,1,8837.50),
(23,23,1,13045.84),
(24,24,1,9679.16),
(25,25,1,14729.16),
(26,26,1,9258.34),
(27,27,1,12204.16),
(28,28,1,8416.66),
(29,29,1,13466.66),
(30,30,1,10100);

COMMIT;


-- ======================================================
-- 17 . Registros com parcelas em atraso
-- ======================================================

INSERT INTO Cartorio (cns, nome, municipio, endereco, uf) VALUES
('999123', '1º Oficial de Registro de Imóveis', 'São Paulo', 'Rua da Consolação, 500', 'SP')
ON CONFLICT DO NOTHING;

INSERT INTO Funcionario (matricula, cpf, nome, cargo, email_institucional, codigo_agencia) VALUES
(99101, '99922233344', 'Roberto Almeida', 'Gerente de Crédito', 'roberto.almeida@bancoagr.com.br', 99001)
ON CONFLICT DO NOTHING;

-- 2. 20 Clientes
INSERT INTO Cliente (cpf, email, nome, data_nascimento, profissao, renda_mensal, estado_civil, telefone, endereco, codigo_agencia) VALUES
('99900000001', 'ana.silva@email.com', 'Ana Clara Silva', '1985-03-12', 'Engenheira Civil', 12500.00, 'Casado', '11988880001', 'Rua das Flores, 101', 99001),
('99900000002', 'bruno.santos@email.com', 'Bruno Henrique Santos', '1990-07-22', 'Analista de Sistemas', 9800.00, 'Solteiro', '11988880002', 'Av. Brasil, 202', 99001),
('99900000003', 'carla.mendes@email.com', 'Carla Beatriz Mendes', '1978-11-05', 'Médica', 22000.00, 'Divorciado', '11988880003', 'Rua Augusta, 303', 99002),
('99900000004', 'diego.oliveira@email.com', 'Diego Costa Oliveira', '1988-01-19', 'Comerciante', 7500.00, 'Casado', '11988880004', 'Rua Vergueiro, 404', 99001),
('99900000005', 'elena.rocha@email.com', 'Elena Martins Rocha', '1992-09-30', 'Arquiteta', 11200.00, 'Solteiro', '11988880005', 'Al. Santos, 505', 99002),
('99900000006', 'fabio.lima@email.com', 'Fábio Pereira Lima', '1980-04-14', 'Advogado', 15000.00, 'Casado', '11988880006', 'Rua Oscar Freire, 606', 99002),
('99900000007', 'gabriela.souza@email.com', 'Gabriela Nunes Souza', '1995-12-08', 'Designer', 6800.00, 'Solteiro', '11988880007', 'Rua Pamplona, 707', 99001),
('99900000008', 'hugo.ferreira@email.com', 'Hugo César Ferreira', '1975-06-25', 'Empresário', 28000.00, 'Casado', '11988880008', 'Av. Europa, 808', 99002),
('99900000009', 'isabela.costa@email.com', 'Isabela Ramos Costa', '1989-02-17', 'Farmacêutica', 8400.00, 'Separado', '11988880009', 'Rua Haddock Lobo, 909', 99001),
('99900000010', 'joao.alves@email.com', 'João Pedro Alves', '1983-08-03', 'Contador', 9200.00, 'Casado', '11988880010', 'Rua Bela Cintra, 1010', 99001),
('99900000011', 'karina.gomes@email.com', 'Karina Dias Gomes', '1991-05-29', 'Professora', 5900.00, 'Solteiro', '11988880011', 'Rua Frei Caneca, 1111', 99001),
('99900000012', 'lucas.martins@email.com', 'Lucas Andrade Martins', '1986-10-11', 'Gerente Comercial', 13400.00, 'Casado', '11988880012', 'Av. Rebouças, 1212', 99002),
('99900000013', 'mariana.ribeiro@email.com', 'Mariana Teixeira Ribeiro', '1993-04-02', 'Psicóloga', 7900.00, 'Solteiro', '11988880013', 'Rua Teodoro Sampaio, 1313', 99002),
('99900000014', 'nicolas.castro@email.com', 'Nicolas Vieira Castro', '1979-09-15', 'Engenheiro Mecânico', 14800.00, 'Divorciado', '11988880014', 'Rua Cardeal Arcoverde, 1414', 99001),
('99900000015', 'olivia.cardoso@email.com', 'Olívia Borges Cardoso', '1987-07-07', 'Jornalista', 8600.00, 'Casado', '11988880015', 'Rua Mourato Coelho, 1515', 99002),
('99900000016', 'paulo.barbosa@email.com', 'Paulo Ricardo Barbosa', '1972-01-28', 'Dentista', 18500.00, 'Viúva', '11988880016', 'Rua Aspicuelta, 1616', 99002),
('99900000017', 'queila.pinto@email.com', 'Queila Araujo Pinto', '1994-11-20', 'Fisioterapeuta', 7100.00, 'Solteiro', '11988880017', 'Rua Harmonia, 1717', 99001),
('99900000018', 'rafael.moreira@email.com', 'Rafael Nogueira Moreira', '1984-03-09', 'Bancário', 10500.00, 'Casado', '11988880018', 'Rua Girassol, 1818', 99001),
('99900000019', 'sabrina.farias@email.com', 'Sabrina Correia Farias', '1990-08-24', 'Nutricionista', 7300.00, 'Solteiro', '11988880019', 'Rua Wisard, 1919', 99002),
('99900000020', 'thiago.batista@email.com', 'Thiago Monteiro Batista', '1981-12-31', 'Administrador', 11900.00, 'Casado', '11988880020', 'Rua Fradique Coutinho, 2020', 99002)
ON CONFLICT DO NOTHING;

-- 3. 20 Imóveis
INSERT INTO Imovel (id, matricula, endereco, area_construida, condicao, habitabilidade, cns_cartorio) VALUES
(98001, 98001, 'Imóvel Financiado Nº 1', 76.0, 'NOVO', TRUE, '999123'),
(98002, 98002, 'Imóvel Financiado Nº 2', 77.0, 'NOVO', TRUE, '999123'),
(98003, 98003, 'Imóvel Financiado Nº 3', 78.0, 'NOVO', TRUE, '999123'),
(98004, 98004, 'Imóvel Financiado Nº 4', 79.0, 'NOVO', TRUE, '999123'),
(98005, 98005, 'Imóvel Financiado Nº 5', 80.0, 'NOVO', TRUE, '999123'),
(98006, 98006, 'Imóvel Financiado Nº 6', 81.0, 'NOVO', TRUE, '999123'),
(98007, 98007, 'Imóvel Financiado Nº 7', 82.0, 'NOVO', TRUE, '999123'),
(98008, 98008, 'Imóvel Financiado Nº 8', 83.0, 'NOVO', TRUE, '999123'),
(98009, 98009, 'Imóvel Financiado Nº 9', 84.0, 'NOVO', TRUE, '999123'),
(98010, 98010, 'Imóvel Financiado Nº 10', 85.0, 'NOVO', TRUE, '999123'),
(98011, 98011, 'Imóvel Financiado Nº 11', 86.0, 'NOVO', TRUE, '999123'),
(98012, 98012, 'Imóvel Financiado Nº 12', 87.0, 'NOVO', TRUE, '999123'),
(98013, 98013, 'Imóvel Financiado Nº 13', 88.0, 'NOVO', TRUE, '999123'),
(98014, 98014, 'Imóvel Financiado Nº 14', 89.0, 'NOVO', TRUE, '999123'),
(98015, 98015, 'Imóvel Financiado Nº 15', 90.0, 'NOVO', TRUE, '999123'),
(98016, 98016, 'Imóvel Financiado Nº 16', 91.0, 'NOVO', TRUE, '999123'),
(98017, 98017, 'Imóvel Financiado Nº 17', 92.0, 'NOVO', TRUE, '999123'),
(98018, 98018, 'Imóvel Financiado Nº 18', 93.0, 'NOVO', TRUE, '999123'),
(98019, 98019, 'Imóvel Financiado Nº 19', 94.0, 'NOVO', TRUE, '999123'),
(98020, 98020, 'Imóvel Financiado Nº 20', 95.0, 'NOVO', TRUE, '999123')
ON CONFLICT DO NOTHING;

-- 4. 20 Propostas
INSERT INTO Proposta (id, data_abertura, valor_solicitado, valor_imovel_informado, prazo_desejado, situacao, id_imovel, agencia_codigo) VALUES
(99001, '2025-01-05', 215000.00, 320000.00, 120, 'APROVADA', 98001, 99001),
(99002, '2025-01-05', 230000.00, 340000.00, 120, 'APROVADA', 98002, 99002),
(99003, '2025-01-05', 245000.00, 360000.00, 120, 'APROVADA', 98003, 99001),
(99004, '2025-01-05', 260000.00, 380000.00, 120, 'APROVADA', 98004, 99002),
(99005, '2025-01-05', 275000.00, 400000.00, 120, 'APROVADA', 98005, 99001),
(99006, '2025-01-05', 290000.00, 420000.00, 120, 'APROVADA', 98006, 99002),
(99007, '2025-01-05', 305000.00, 440000.00, 120, 'APROVADA', 98007, 99001),
(99008, '2025-01-05', 320000.00, 460000.00, 120, 'APROVADA', 98008, 99002),
(99009, '2025-01-05', 335000.00, 480000.00, 120, 'APROVADA', 98009, 99001),
(99010, '2025-01-05', 350000.00, 500000.00, 120, 'APROVADA', 98010, 99002),
(99011, '2025-01-05', 365000.00, 520000.00, 120, 'APROVADA', 98011, 99001),
(99012, '2025-01-05', 380000.00, 540000.00, 120, 'APROVADA', 98012, 99002),
(99013, '2025-01-05', 395000.00, 560000.00, 120, 'APROVADA', 98013, 99001),
(99014, '2025-01-05', 410000.00, 580000.00, 120, 'APROVADA', 98014, 99002),
(99015, '2025-01-05', 425000.00, 600000.00, 120, 'APROVADA', 98015, 99001),
(99016, '2025-01-05', 440000.00, 620000.00, 120, 'APROVADA', 98016, 99002),
(99017, '2025-01-05', 455000.00, 640000.00, 120, 'APROVADA', 98017, 99001),
(99018, '2025-01-05', 470000.00, 660000.00, 120, 'APROVADA', 98018, 99002),
(99019, '2025-01-05', 485000.00, 680000.00, 120, 'APROVADA', 98019, 99001),
(99020, '2025-01-05', 500000.00, 700000.00, 120, 'APROVADA', 98020, 99002)
ON CONFLICT DO NOTHING;

-- 5. Participa (liga Cliente à Proposta)
INSERT INTO Participa (id_proposta, cpf_cliente, papel, renda_comprometida) VALUES
(99001, '99900000001', 'TITULAR', 3500.00),
(99002, '99900000002', 'TITULAR', 2800.00),
(99003, '99900000003', 'TITULAR', 6000.00),
(99004, '99900000004', 'TITULAR', 2200.00),
(99005, '99900000005', 'TITULAR', 3200.00),
(99006, '99900000006', 'TITULAR', 4200.00),
(99007, '99900000007', 'TITULAR', 2000.00),
(99008, '99900000008', 'TITULAR', 7500.00),
(99009, '99900000009', 'TITULAR', 2500.00),
(99010, '99900000010', 'TITULAR', 2700.00),
(99011, '99900000011', 'TITULAR', 1750.00),
(99012, '99900000012', 'TITULAR', 3900.00),
(99013, '99900000013', 'TITULAR', 2300.00),
(99014, '99900000014', 'TITULAR', 4300.00),
(99015, '99900000015', 'TITULAR', 2550.00),
(99016, '99900000016', 'TITULAR', 5200.00),
(99017, '99900000017', 'TITULAR', 2100.00),
(99018, '99900000018', 'TITULAR', 3100.00),
(99019, '99900000019', 'TITULAR', 2150.00),
(99020, '99900000020', 'TITULAR', 3500.00)
ON CONFLICT DO NOTHING;

-- 6. 20 Avaliações (resultado = 'APTO')
INSERT INTO Avaliacao (id, data, prazo_validade, valor_avaliado, parecer_tecnico, parecer, resultado, id_proposta, matricula_funcionario) VALUES
(99001, '2025-01-10', '2025-07-10', 320000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99001, 99101),
(99002, '2025-01-10', '2025-07-10', 340000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99002, 99101),
(99003, '2025-01-10', '2025-07-10', 360000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99003, 99101),
(99004, '2025-01-10', '2025-07-10', 380000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99004, 99101),
(99005, '2025-01-10', '2025-07-10', 400000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99005, 99101),
(99006, '2025-01-10', '2025-07-10', 420000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99006, 99101),
(99007, '2025-01-10', '2025-07-10', 440000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99007, 99101),
(99008, '2025-01-10', '2025-07-10', 460000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99008, 99101),
(99009, '2025-01-10', '2025-07-10', 480000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99009, 99101),
(99010, '2025-01-10', '2025-07-10', 500000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99010, 99101),
(99011, '2025-01-10', '2025-07-10', 520000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99011, 99101),
(99012, '2025-01-10', '2025-07-10', 540000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99012, 99101),
(99013, '2025-01-10', '2025-07-10', 560000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99013, 99101),
(99014, '2025-01-10', '2025-07-10', 580000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99014, 99101),
(99015, '2025-01-10', '2025-07-10', 600000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99015, 99101),
(99016, '2025-01-10', '2025-07-10', 620000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99016, 99101),
(99017, '2025-01-10', '2025-07-10', 640000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99017, 99101),
(99018, '2025-01-10', '2025-07-10', 660000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99018, 99101),
(99019, '2025-01-10', '2025-07-10', 680000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99019, 99101),
(99020, '2025-01-10', '2025-07-10', 700000.00, TRUE, 'Imóvel em perfeitas condições', 'APTO', 99020, 99101)
ON CONFLICT DO NOTHING;

-- 7. 20 Análises de Crédito
INSERT INTO Analise_de_credito (id, limite_aprovado, data, taxa_mensal_aprovada, prazo_aprovado, prazo_validade, perc_comprometimento, resultado, parecer, id_proposta, matricula_funcionario) VALUES
(99001, 215000.00, '2025-01-12', 0.79, 120, '2025-07-12', 28.0, TRUE, 'Crédito aprovado', 99001, 99101),
(99002, 230000.00, '2025-01-12', 0.79, 120, '2025-07-12', 28.5, TRUE, 'Crédito aprovado', 99002, 99101),
(99003, 245000.00, '2025-01-12', 0.79, 120, '2025-07-12', 27.2, TRUE, 'Crédito aprovado', 99003, 99101),
(99004, 260000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.3, TRUE, 'Crédito aprovado', 99004, 99101),
(99005, 275000.00, '2025-01-12', 0.79, 120, '2025-07-12', 28.5, TRUE, 'Crédito aprovado', 99005, 99101),
(99006, 290000.00, '2025-01-12', 0.79, 120, '2025-07-12', 28.0, TRUE, 'Crédito aprovado', 99006, 99101),
(99007, 305000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.4, TRUE, 'Crédito aprovado', 99007, 99101),
(99008, 320000.00, '2025-01-12', 0.79, 120, '2025-07-12', 26.7, TRUE, 'Crédito aprovado', 99008, 99101),
(99009, 335000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.7, TRUE, 'Crédito aprovado', 99009, 99101),
(99010, 350000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.3, TRUE, 'Crédito aprovado', 99010, 99101),
(99011, 365000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.6, TRUE, 'Crédito aprovado', 99011, 99101),
(99012, 380000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.1, TRUE, 'Crédito aprovado', 99012, 99101),
(99013, 395000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.1, TRUE, 'Crédito aprovado', 99013, 99101),
(99014, 410000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.0, TRUE, 'Crédito aprovado', 99014, 99101),
(99015, 425000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.6, TRUE, 'Crédito aprovado', 99015, 99101),
(99016, 440000.00, '2025-01-12', 0.79, 120, '2025-07-12', 28.1, TRUE, 'Crédito aprovado', 99016, 99101),
(99017, 455000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.5, TRUE, 'Crédito aprovado', 99017, 99101),
(99018, 470000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.5, TRUE, 'Crédito aprovado', 99018, 99101),
(99019, 485000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.4, TRUE, 'Crédito aprovado', 99019, 99101),
(99020, 500000.00, '2025-01-12', 0.79, 120, '2025-07-12', 29.4, TRUE, 'Crédito aprovado', 99020, 99101)
ON CONFLICT DO NOTHING;

-- 8. 20 Contratos (situacao_formal = 'ASSINADO')
INSERT INTO Contrato (numero, situacao_formal, taxa_mora_diaria, perc_multa, data_assinatura, qtd_parcelas, valor_contratado, sistema_amortizacao, taxa_juros_anual, matricula_funcionario, id_proposta, id_analise, id_avaliacao) VALUES
(99001, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 215000.00, 'PRICE', 9.5, 99101, 99001, 99001, 99001),
(99002, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 230000.00, 'PRICE', 9.5, 99101, 99002, 99002, 99002),
(99003, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 245000.00, 'SAC', 9.5, 99101, 99003, 99003, 99003),
(99004, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 260000.00, 'PRICE', 9.5, 99101, 99004, 99004, 99004),
(99005, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 275000.00, 'SAC', 9.5, 99101, 99005, 99005, 99005),
(99006, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 290000.00, 'PRICE', 9.5, 99101, 99006, 99006, 99006),
(99007, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 305000.00, 'PRICE', 9.5, 99101, 99007, 99007, 99007),
(99008, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 320000.00, 'SAC', 9.5, 99101, 99008, 99008, 99008),
(99009, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 335000.00, 'PRICE', 9.5, 99101, 99009, 99009, 99009),
(99010, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 350000.00, 'PRICE', 9.5, 99101, 99010, 99010, 99010),
(99011, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 365000.00, 'SAC', 9.5, 99101, 99011, 99011, 99011),
(99012, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 380000.00, 'PRICE', 9.5, 99101, 99012, 99012, 99012),
(99013, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 395000.00, 'PRICE', 9.5, 99101, 99013, 99013, 99013),
(99014, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 410000.00, 'SAC', 9.5, 99101, 99014, 99014, 99014),
(99015, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 425000.00, 'PRICE', 9.5, 99101, 99015, 99015, 99015),
(99016, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 440000.00, 'PRICE', 9.5, 99101, 99016, 99016, 99016),
(99017, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 455000.00, 'SAC', 9.5, 99101, 99017, 99017, 99017),
(99018, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 470000.00, 'PRICE', 9.5, 99101, 99018, 99018, 99018),
(99019, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 485000.00, 'PRICE', 9.5, 99101, 99019, 99019, 99019),
(99020, 'ASSINADO', 0.033, 2.0, '2025-02-01', 120, 500000.00, 'SAC', 9.5, 99101, 99020, 99020, 99020)
ON CONFLICT DO NOTHING;

-- 9. 20 Registros em Cartório
INSERT INTO Registro (id, numero_registro, protocolo, data, cns_cartorio, numero_contrato) VALUES
(95001, 95001, 'PROT-99001', '2025-02-05', '999123', 99001),
(95002, 95002, 'PROT-99002', '2025-02-05', '999123', 99002),
(95003, 95003, 'PROT-99003', '2025-02-05', '999123', 99003),
(95004, 95004, 'PROT-99004', '2025-02-05', '999123', 99004),
(95005, 95005, 'PROT-99005', '2025-02-05', '999123', 99005),
(95006, 95006, 'PROT-99006', '2025-02-05', '999123', 99006),
(95007, 95007, 'PROT-99007', '2025-02-05', '999123', 99007),
(95008, 95008, 'PROT-99008', '2025-02-05', '999123', 99008),
(95009, 95009, 'PROT-99009', '2025-02-05', '999123', 99009),
(95010, 95010, 'PROT-99010', '2025-02-05', '999123', 99010),
(95011, 95011, 'PROT-99011', '2025-02-05', '999123', 99011),
(95012, 95012, 'PROT-99012', '2025-02-05', '999123', 99012),
(95013, 95013, 'PROT-99013', '2025-02-05', '999123', 99013),
(95014, 95014, 'PROT-99014', '2025-02-05', '999123', 99014),
(95015, 95015, 'PROT-99015', '2025-02-05', '999123', 99015),
(95016, 95016, 'PROT-99016', '2025-02-05', '999123', 99016),
(95017, 95017, 'PROT-99017', '2025-02-05', '999123', 99017),
(95018, 95018, 'PROT-99018', '2025-02-05', '999123', 99018),
(95019, 95019, 'PROT-99019', '2025-02-05', '999123', 99019),
(95020, 95020, 'PROT-99020', '2025-02-05', '999123', 99020)
ON CONFLICT DO NOTHING;

-- 10. Parcelas vencidas distribuídas pelos 20 contratos
INSERT INTO Parcela (numero, data_vencimento, valor_base, encargos, numero_contrato) VALUES
-- Contrato 99001 (Ana Clara - 4 parcelas)
(99001, '2026-07-10', 2010.50, 114.21, 99001),
(99002, '2026-08-10', 2010.50, 95.71, 99001),
(99003, '2026-09-10', 2010.50, 77.21, 99001),
(99004, '2026-10-10', 2010.50, 58.71, 99001),
-- Contrato 99002 (Bruno - 1 parcela)
(99005, '2026-10-15', 2221.00, 62.92, 99002),
-- Contrato 99003 (Carla - 4 parcelas)
(99006, '2026-07-05', 2431.50, 122.63, 99003),
(99007, '2026-08-05', 2431.50, 104.13, 99003),
(99008, '2026-09-05', 2431.50, 85.63, 99003),
(99009, '2026-10-05', 2431.50, 67.13, 99003),
-- Contrato 99004 (Diego - 1 parcela)
(99010, '2026-10-20', 2642.00, 71.34, 99004),
-- Contrato 99005 (Elena - 4 parcelas)
(99011, '2026-07-12', 2852.50, 131.05, 99005),
(99012, '2026-08-12', 2852.50, 112.55, 99005),
(99013, '2026-09-12', 2852.50, 94.05, 99005),
(99014, '2026-10-12', 2852.50, 75.55, 99005),
-- Contrato 99006 (Fábio - 1 parcela)
(99015, '2026-10-18', 3063.00, 79.76, 99006),
-- Contrato 99007 (Gabriela - 4 parcelas)
(99016, '2026-07-08', 3273.50, 139.47, 99007),
(99017, '2026-08-08', 3273.50, 120.97, 99007),
(99018, '2026-09-08', 3273.50, 102.47, 99007),
(99019, '2026-10-08', 3273.50, 83.97, 99007),
-- Contrato 99008 (Hugo - 1 parcela)
(99020, '2026-10-25', 3484.00, 88.18, 99008),
-- Contrato 99009 (Isabela - 4 parcelas)
(99021, '2026-07-14', 3694.50, 147.89, 99009),
(99022, '2026-08-14', 3694.50, 129.39, 99009),
(99023, '2026-09-14', 3694.50, 110.89, 99009),
(99024, '2026-10-14', 3694.50, 92.39, 99009),
-- Contrato 99010 (João Pedro - 1 parcela)
(99025, '2026-10-11', 3905.00, 96.60, 99010),
-- Contrato 99011 (Karina - 4 parcelas)
(99026, '2026-07-03', 4115.50, 156.31, 99011),
(99027, '2026-08-03', 4115.50, 137.81, 99011),
(99028, '2026-09-03', 4115.50, 119.31, 99011),
(99029, '2026-10-03', 4115.50, 100.81, 99011),
-- Contrato 99012 (Lucas - 1 parcela)
(99030, '2026-10-19', 4326.00, 105.02, 99012),
-- Contrato 99013 (Mariana - 4 parcelas)
(99031, '2026-07-09', 4536.50, 164.73, 99013),
(99032, '2026-08-09', 4536.50, 146.23, 99013),
(99033, '2026-09-09', 4536.50, 127.73, 99013),
(99034, '2026-10-09', 4536.50, 109.23, 99013),
-- Contrato 99014 (Nicolas - 1 parcela)
(99035, '2026-10-22', 4747.00, 113.44, 99014),
-- Contrato 99015 (Olívia - 4 parcelas)
(99036, '2026-07-06', 4957.50, 173.15, 99015),
(99037, '2026-08-06', 4957.50, 154.65, 99015),
(99038, '2026-09-06', 4957.50, 136.15, 99015),
(99039, '2026-10-06', 4957.50, 117.65, 99015),
-- Contrato 99016 (Paulo - 1 parcela)
(99040, '2026-10-17', 5168.00, 121.86, 99016),
-- Contrato 99017 (Queila - 4 parcelas)
(99041, '2026-07-11', 5378.50, 181.57, 99017),
(99042, '2026-08-11', 5378.50, 163.07, 99017),
(99043, '2026-09-11', 5378.50, 144.57, 99017),
(99044, '2026-10-11', 5378.50, 126.07, 99017),
-- Contrato 99018 (Rafael - 1 parcela)
(99045, '2026-10-28', 5589.00, 130.28, 99018),
-- Contrato 99019 (Sabrina - 4 parcelas)
(99046, '2026-07-04', 5799.50, 189.99, 99019),
(99047, '2026-08-04', 5799.50, 171.49, 99019),
(99048, '2026-09-04', 5799.50, 152.99, 99019),
(99049, '2026-10-04', 5799.50, 134.49, 99019),
-- Contrato 99020 (Thiago - 5 parcelas)
(99050, '2026-06-15', 6010.00, 216.90, 99020),
(99051, '2026-07-15', 6010.00, 198.40, 99020),
(99052, '2026-08-15', 6010.00, 179.90, 99020),
(99053, '2026-09-15', 6010.00, 161.40, 99020),
(99054, '2026-10-15', 6010.00, 142.90, 99020)
ON CONFLICT DO NOTHING;

-- 11. Pagamentos parciais e Distribui_Se_Em
INSERT INTO Pagamento (id, data, valor_total, forma_pagamento, cpf_cliente, numero_contrato, referencia_bancaria) VALUES
(99001, '2026-09-10', 1000.00, 'Boleto', '99900000001', 99001, 'REF-BANC-99001'),
(99002, '2026-10-05', 1500.00, 'Débito Automático', '99900000005', 99005, 'REF-BANC-99002'),
(99003, '2026-10-20', 800.00, 'Boleto', '99900000010', 99010, 'REF-BANC-99003')
ON CONFLICT DO NOTHING;

INSERT INTO Distribui_Se_Em (id_pagamento, numero_contrato, numero_parcela, valor_alocado) VALUES
(99001, 99001, 99001, 1000.00),
(99002, 99005, 99013, 1500.00),
(99003, 99010, 99025, 800.00)
ON CONFLICT DO NOTHING;
