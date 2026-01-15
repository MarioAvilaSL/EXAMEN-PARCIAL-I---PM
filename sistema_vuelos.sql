--
-- PostgreSQL database dump
--

-- Dumped from database version 16.2
-- Dumped by pg_dump version 16.2

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: aerolineas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.aerolineas (
    id_aerolinea integer NOT NULL,
    nombre character varying(100) NOT NULL
);


ALTER TABLE public.aerolineas OWNER TO postgres;

--
-- Name: aerolineas_id_aerolinea_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.aerolineas_id_aerolinea_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.aerolineas_id_aerolinea_seq OWNER TO postgres;

--
-- Name: aerolineas_id_aerolinea_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.aerolineas_id_aerolinea_seq OWNED BY public.aerolineas.id_aerolinea;


--
-- Name: aeropuertos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.aeropuertos (
    id_aeropuerto integer NOT NULL,
    nombre character varying(100) NOT NULL,
    ciudad character varying(50) NOT NULL
);


ALTER TABLE public.aeropuertos OWNER TO postgres;

--
-- Name: aeropuertos_id_aeropuerto_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.aeropuertos_id_aeropuerto_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.aeropuertos_id_aeropuerto_seq OWNER TO postgres;

--
-- Name: aeropuertos_id_aeropuerto_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.aeropuertos_id_aeropuerto_seq OWNED BY public.aeropuertos.id_aeropuerto;


--
-- Name: asientos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asientos (
    id_asiento integer NOT NULL,
    id_vuelo integer NOT NULL,
    numero_asiento character varying(5) NOT NULL,
    categoria character varying(20) NOT NULL,
    precio numeric(10,2) NOT NULL,
    disponible boolean DEFAULT true
);


ALTER TABLE public.asientos OWNER TO postgres;

--
-- Name: asientos_id_asiento_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.asientos_id_asiento_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.asientos_id_asiento_seq OWNER TO postgres;

--
-- Name: asientos_id_asiento_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.asientos_id_asiento_seq OWNED BY public.asientos.id_asiento;


--
-- Name: billetes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.billetes (
    id_billete integer NOT NULL,
    id_reserva integer NOT NULL,
    fecha_compra timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    monto_total numeric(10,2) NOT NULL
);


ALTER TABLE public.billetes OWNER TO postgres;

--
-- Name: billetes_id_billete_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.billetes_id_billete_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.billetes_id_billete_seq OWNER TO postgres;

--
-- Name: billetes_id_billete_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.billetes_id_billete_seq OWNED BY public.billetes.id_billete;


--
-- Name: detalles_reserva; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.detalles_reserva (
    id_reserva integer NOT NULL,
    id_asiento integer NOT NULL,
    nombre_pasajero character varying(100) NOT NULL
);


ALTER TABLE public.detalles_reserva OWNER TO postgres;

--
-- Name: reservas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reservas (
    id_reserva integer NOT NULL,
    id_usuario integer NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    estado character varying(20) NOT NULL
);


ALTER TABLE public.reservas OWNER TO postgres;

--
-- Name: reservas_id_reserva_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reservas_id_reserva_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reservas_id_reserva_seq OWNER TO postgres;

--
-- Name: reservas_id_reserva_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reservas_id_reserva_seq OWNED BY public.reservas.id_reserva;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios (
    id_usuario integer NOT NULL,
    nombre_completo character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    password_hash character varying(255) NOT NULL,
    token_tarjeta_credito character varying(255)
);


ALTER TABLE public.usuarios OWNER TO postgres;

--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuarios_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_id_usuario_seq OWNER TO postgres;

--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuarios_id_usuario_seq OWNED BY public.usuarios.id_usuario;


--
-- Name: vuelos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vuelos (
    id_vuelo integer NOT NULL,
    numero_vuelo character varying(20) NOT NULL,
    id_aerolinea integer NOT NULL,
    id_aeropuerto_origen integer NOT NULL,
    id_aeropuerto_destino integer NOT NULL,
    fecha_hora_salida timestamp without time zone NOT NULL,
    fecha_hora_llegada timestamp without time zone NOT NULL,
    estado character varying(20) DEFAULT 'A tiempo'::character varying
);


ALTER TABLE public.vuelos OWNER TO postgres;

--
-- Name: vuelos_id_vuelo_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vuelos_id_vuelo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vuelos_id_vuelo_seq OWNER TO postgres;

--
-- Name: vuelos_id_vuelo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vuelos_id_vuelo_seq OWNED BY public.vuelos.id_vuelo;


--
-- Name: aerolineas id_aerolinea; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.aerolineas ALTER COLUMN id_aerolinea SET DEFAULT nextval('public.aerolineas_id_aerolinea_seq'::regclass);


--
-- Name: aeropuertos id_aeropuerto; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.aeropuertos ALTER COLUMN id_aeropuerto SET DEFAULT nextval('public.aeropuertos_id_aeropuerto_seq'::regclass);


--
-- Name: asientos id_asiento; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asientos ALTER COLUMN id_asiento SET DEFAULT nextval('public.asientos_id_asiento_seq'::regclass);


--
-- Name: billetes id_billete; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.billetes ALTER COLUMN id_billete SET DEFAULT nextval('public.billetes_id_billete_seq'::regclass);


--
-- Name: reservas id_reserva; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservas ALTER COLUMN id_reserva SET DEFAULT nextval('public.reservas_id_reserva_seq'::regclass);


--
-- Name: usuarios id_usuario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuarios_id_usuario_seq'::regclass);


--
-- Name: vuelos id_vuelo; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vuelos ALTER COLUMN id_vuelo SET DEFAULT nextval('public.vuelos_id_vuelo_seq'::regclass);


--
-- Data for Name: aerolineas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.aerolineas (id_aerolinea, nombre) FROM stdin;
1	LATAM
2	Avianca
\.


--
-- Data for Name: aeropuertos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.aeropuertos (id_aeropuerto, nombre, ciudad) FROM stdin;
1	Mariscal Sucre	Quito
2	José Joaquín de Olmedo	Guayaquil
\.


--
-- Data for Name: asientos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asientos (id_asiento, id_vuelo, numero_asiento, categoria, precio, disponible) FROM stdin;
3	1	C2	Turista	80.50	t
1	1	A1	Ejecutiva	120.00	f
2	1	B5	Turista	80.50	f
\.


--
-- Data for Name: billetes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.billetes (id_billete, id_reserva, fecha_compra, monto_total) FROM stdin;
1	4	2025-10-18 21:13:29.827756	80.50
\.


--
-- Data for Name: detalles_reserva; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.detalles_reserva (id_reserva, id_asiento, nombre_pasajero) FROM stdin;
3	1	Elena Campos
4	2	Pasajero por definir
\.


--
-- Data for Name: reservas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reservas (id_reserva, id_usuario, fecha_creacion, estado) FROM stdin;
3	1	2025-10-18 20:43:01.810496	Pendiente
4	2	2025-10-18 21:13:23.940052	Confirmada
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuarios (id_usuario, nombre_completo, email, password_hash, token_tarjeta_credito) FROM stdin;
1	Mario Andretti	mario@example.com	$2b$10$47mQUFF/9M8DARhgPrbzbOqz1LyfVSb9/a9VMeJnh4uG6FHOakO5G	\N
2	Mario Avila	mario@gmail.com	$2a$10$YHNn0myBYh8PJEL8MYTrROnTsCVG5v8.sD0ZEmhAx6nKBL6bE.1Ri	\N
3	diego	diego@gmail.com	$2a$10$xvb54QJa3jnV2E5etwXsx.DM23EyBvRT4ieTYBw9vRLwdFHOLQAMm	\N
\.


--
-- Data for Name: vuelos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vuelos (id_vuelo, numero_vuelo, id_aerolinea, id_aeropuerto_origen, id_aeropuerto_destino, fecha_hora_salida, fecha_hora_llegada, estado) FROM stdin;
1	LA123	1	1	2	2025-12-25 08:00:00	2025-12-25 09:00:00	A tiempo
2	AV456	2	1	2	2025-12-25 14:30:00	2025-12-25 15:30:00	A tiempo
3	LA789	1	2	1	2025-12-25 10:00:00	2025-12-25 11:00:00	A tiempo
\.


--
-- Name: aerolineas_id_aerolinea_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.aerolineas_id_aerolinea_seq', 2, true);


--
-- Name: aeropuertos_id_aeropuerto_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.aeropuertos_id_aeropuerto_seq', 2, true);


--
-- Name: asientos_id_asiento_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.asientos_id_asiento_seq', 3, true);


--
-- Name: billetes_id_billete_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.billetes_id_billete_seq', 1, true);


--
-- Name: reservas_id_reserva_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reservas_id_reserva_seq', 4, true);


--
-- Name: usuarios_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuarios_id_usuario_seq', 3, true);


--
-- Name: vuelos_id_vuelo_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.vuelos_id_vuelo_seq', 3, true);


--
-- Name: aerolineas aerolineas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.aerolineas
    ADD CONSTRAINT aerolineas_nombre_key UNIQUE (nombre);


--
-- Name: aerolineas aerolineas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.aerolineas
    ADD CONSTRAINT aerolineas_pkey PRIMARY KEY (id_aerolinea);


--
-- Name: aeropuertos aeropuertos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.aeropuertos
    ADD CONSTRAINT aeropuertos_pkey PRIMARY KEY (id_aeropuerto);


--
-- Name: asientos asientos_id_vuelo_numero_asiento_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asientos
    ADD CONSTRAINT asientos_id_vuelo_numero_asiento_key UNIQUE (id_vuelo, numero_asiento);


--
-- Name: asientos asientos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asientos
    ADD CONSTRAINT asientos_pkey PRIMARY KEY (id_asiento);


--
-- Name: billetes billetes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.billetes
    ADD CONSTRAINT billetes_pkey PRIMARY KEY (id_billete);


--
-- Name: detalles_reserva detalles_reserva_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalles_reserva
    ADD CONSTRAINT detalles_reserva_pkey PRIMARY KEY (id_reserva, id_asiento);


--
-- Name: reservas reservas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservas
    ADD CONSTRAINT reservas_pkey PRIMARY KEY (id_reserva);


--
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id_usuario);


--
-- Name: vuelos vuelos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vuelos
    ADD CONSTRAINT vuelos_pkey PRIMARY KEY (id_vuelo);


--
-- Name: asientos asientos_id_vuelo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asientos
    ADD CONSTRAINT asientos_id_vuelo_fkey FOREIGN KEY (id_vuelo) REFERENCES public.vuelos(id_vuelo) ON DELETE CASCADE;


--
-- Name: billetes billetes_id_reserva_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.billetes
    ADD CONSTRAINT billetes_id_reserva_fkey FOREIGN KEY (id_reserva) REFERENCES public.reservas(id_reserva);


--
-- Name: detalles_reserva detalles_reserva_id_asiento_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalles_reserva
    ADD CONSTRAINT detalles_reserva_id_asiento_fkey FOREIGN KEY (id_asiento) REFERENCES public.asientos(id_asiento);


--
-- Name: detalles_reserva detalles_reserva_id_reserva_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalles_reserva
    ADD CONSTRAINT detalles_reserva_id_reserva_fkey FOREIGN KEY (id_reserva) REFERENCES public.reservas(id_reserva) ON DELETE CASCADE;


--
-- Name: reservas reservas_id_usuario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservas
    ADD CONSTRAINT reservas_id_usuario_fkey FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id_usuario);


--
-- Name: vuelos vuelos_id_aerolinea_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vuelos
    ADD CONSTRAINT vuelos_id_aerolinea_fkey FOREIGN KEY (id_aerolinea) REFERENCES public.aerolineas(id_aerolinea);


--
-- Name: vuelos vuelos_id_aeropuerto_destino_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vuelos
    ADD CONSTRAINT vuelos_id_aeropuerto_destino_fkey FOREIGN KEY (id_aeropuerto_destino) REFERENCES public.aeropuertos(id_aeropuerto);


--
-- Name: vuelos vuelos_id_aeropuerto_origen_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vuelos
    ADD CONSTRAINT vuelos_id_aeropuerto_origen_fkey FOREIGN KEY (id_aeropuerto_origen) REFERENCES public.aeropuertos(id_aeropuerto);


--
-- PostgreSQL database dump complete
--

