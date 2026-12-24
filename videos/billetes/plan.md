# Los billetes de Portugal, 1925: plan
Idea: billetes falsos hechos por la imprenta verdadera; los delató un número repetido.
Mezcla: personajes en ilustración 2D (`../londres/world.ts`) y escenarios 3D (`mundo3d.ts`): imprenta, Lisboa, escuela de cartón, pilas, torre, montaña de dinero, bancos, sobre, Oporto, fila de billetes, barco, mezcla y cartera.
El número repetido (104728) se tapa con «? ? ?» hasta que la voz lo dice. Los billetes de relleno van sin número.
Billete, personajes y edificios son diseños originales. Lo del aviso de la imprenta va con «cuentan que».
Sin música: `sonidos.mjs` hace un sonido por acción. Orden: `node dibuja.mjs video`, `node sonidos.mjs`, `node core/mix.ts videos/billetes videos/billetes/render/silent.mp4 --music -8`.
El final (la cartera) enlaza con el primer cuadro (el billete ante la imprenta).
