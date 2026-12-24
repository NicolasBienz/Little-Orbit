/* The mini bosses and mimics (13h10a, b, c: read those) sort before the maze's own files, so what has to hang on them is done here. */
{if(!MBS.hook){MBS.hook=1;const f=mazeTick;mazeTick=dt=>{f(dt);if(state&&state.maze)MBS.tick(dt);};const j0=MZRN.jobs;MZRN.jobs=L=>{if(j0)j0(L);MBS.jobs(L);};}}
