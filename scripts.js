// --- CHEFE NAVE-MÃE ---
function spawnBoss(){
    let bossLevel = Math.floor(score/20);
    let w = 120 + bossLevel*20, h = 60 + bossLevel*10;
    let livesBoss = 10 + bossLevel*5;
    let speed = 1; // chefão se move horizontalmente
    boss = { x:canvas.width/2-w/2, y:50, width:w, height:h, color:"#ff0000",
             speed:speed, lives:livesBoss, isAlive:true, bullets:[], fireRate:100 };
}

// --- CHEFE ATACA ---
function bossShoot(){
    if(boss && boss.isAlive && Math.random()*boss.fireRate < 1){
        // cria bala que cai do centro do chefe
        boss.bullets.push({
            x: boss.x + boss.width/2 - 4,
            y: boss.y + boss.height,
            width:6, height:12,
            color:"orange",
            speed:3
        });
    }
}

// --- UPDATE ---
function update(){
    if(lives<=0){ alert("Fim de jogo! Pontuação: "+score); location.reload(); return; }
    if(!isPaused){
        player.glow+=player.glowDir*0.5; if(player.glow>10||player.glow<0) player.glowDir*=-1;
        if(keys["ArrowLeft"] && player.x>0) player.x-=5;
        if(keys["ArrowRight"] && player.x<canvas.width-player.width) player.x+=5;

        bullets.forEach((b,i)=>{ b.y-=5; if(b.y<0) bullets.splice(i,1); });
        if(score>=20 && (!boss || !boss.isAlive) && score%20===0) spawnBoss();

        enemies.forEach(e=>{
            e.y+=e.speed;
            if(e.x<player.x+player.width && e.x+e.width>player.x && e.y<player.y+player.height && e.y+e.height>player.y){
                lives--; e.y=-50; e.x=Math.random()*(canvas.width-e.width); updateScoreLives();
            }
        });

        bullets.forEach((b,bi)=>{
            enemies.forEach((e,ei)=>{
                if(b.x<e.x+e.width && b.x+b.width>e.x && b.y<e.y+e.height && b.y+b.height>e.y){
                    score+=10; updateScoreLives(); createParticles(e.x+e.width/2,e.y+e.height/2,20,"magenta");
                    e.y=-50; e.x=Math.random()*(canvas.width-e.width); bullets.splice(bi,1);
                }
            });
        });

        // --- CHEFE ---
        if(boss && boss.isAlive){
            // Move horizontalmente
            boss.x += boss.speed;
            if(boss.x <=0 || boss.x + boss.width>=canvas.width) boss.speed*=-1;

            // Atira
            bossShoot();

            // Colisão balas do player com chefe
            bullets.forEach((b,bi)=>{
                if(b.x<boss.x+boss.width && b.x+b.width>boss.x && b.y<boss.y+boss.height && b.y+b.height>boss.y){
                    bullets.splice(bi,1); boss.lives--;
                    createParticles(boss.x+boss.width/2,boss.y+boss.height/2,20,"magenta");
                    if(boss.lives<=0){ boss.isAlive=false; score+=10; triggerRGB(); updateScoreLives(); }
                }
            });

            // Colisão balas do chefe com player
            boss.bullets.forEach((b,bi)=>{
                b.y+=b.speed;
                if(b.y > canvas.height) boss.bullets.splice(bi,1);
                if(b.x<player.x+player.width && b.x+b.width>player.x && b.y<player.y+player.height && b.y+b.height>player.y){
                    lives--; updateScoreLives(); boss.bullets.splice(bi,1);
                }
            });
        }

        // Atualiza partículas
        particles.forEach((p,i)=>{ p.x+=p.dx; p.y+=p.dy; p.life--; if(p.life<=0) particles.splice(i,1); });
    }

    draw(); requestAnimationFrame(update);
}

// --- DRAW ---
function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // Player alien
    ctx.save(); ctx.translate(player.x+player.width/2, player.y+player.height/2);
    ctx.rotate(Math.sin(Date.now()/200)*0.1); ctx.shadowBlur=player.glow; ctx.shadowColor=player.color;
    if(rgbEffect){ player.color=`hsl(${rgbHue},100%,50%)`; rgbHue=(rgbHue+2)%360; }
    ctx.fillStyle=player.color; ctx.beginPath(); ctx.arc(0,0,player.width/2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#ff00ff"; ctx.beginPath(); ctx.arc(-8,-5,5,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(8,-5,5,0,Math.PI*2); ctx.fill(); ctx.restore(); ctx.shadowBlur=0;

    // Balas player
    bullets.forEach(b=>{ ctx.fillStyle=b.color; ctx.fillRect(b.x,b.y,b.width,b.height); });

    // Inimigos naves
    enemies.forEach(e=>{
        ctx.save(); ctx.translate(e.x+e.width/2,e.y+e.height/2); ctx.rotate(Math.sin(Date.now()/300+e.x)*0.2);
        ctx.fillStyle=e.color; ctx.beginPath(); ctx.moveTo(0,-e.height/2); ctx.lineTo(-e.width/2,e.height/2);
        ctx.lineTo(e.width/2,e.height/2); ctx.closePath(); ctx.fill(); ctx.restore();
    });

    // --- CHEFE NAVE-MÃE ---
    if(boss && boss.isAlive){
        ctx.fillStyle=boss.color; ctx.fillRect(boss.x,boss.y,boss.width,boss.height);
        ctx.fillStyle="gray"; ctx.fillRect(boss.x,boss.y-10,boss.width,6);
        ctx.fillStyle="lime"; ctx.fillRect(boss.x,boss.y-10,boss.width*(boss.lives/(10+Math.floor(score/20)*5)),6);

        // Desenha balas do chefe
        boss.bullets.forEach(b=>{ ctx.fillStyle=b.color; ctx.fillRect(b.x,b.y,b.width,b.height); });
    }

    // Partículas
    particles.forEach(p=>{ ctx.fillStyle=p.color; ctx.fillRect(p.x,p.y,2,2); });
}

// --- CHEFE NAVE-MÃE ANIMADA ---
if(boss && boss.isAlive){
    // Corpo principal
    ctx.fillStyle=boss.color;
    ctx.fillRect(boss.x,boss.y,boss.width,boss.height);

    // Barras de vida
    ctx.fillStyle="gray";
    ctx.fillRect(boss.x,boss.y-10,boss.width,6);
    ctx.fillStyle="lime";
    ctx.fillRect(boss.x,boss.y-10,boss.width*(boss.lives/(10+Math.floor(score/20)*5)),6);

    // Asas animadas
    let wingOffset = Math.sin(Date.now()/200)*10;
    ctx.fillStyle="#ff8800";
    ctx.beginPath();
    // Asa esquerda
    ctx.moveTo(boss.x, boss.y + boss.height/2);
    ctx.lineTo(boss.x - 20, boss.y + boss.height/2 + wingOffset);
    ctx.lineTo(boss.x, boss.y + boss.height);
    ctx.closePath();
    ctx.fill();
    // Asa direita
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width, boss.y + boss.height/2);
    ctx.lineTo(boss.x + boss.width + 20, boss.y + boss.height/2 - wingOffset);
    ctx.lineTo(boss.x + boss.width, boss.y + boss.height);
    ctx.closePath();
    ctx.fill();

    // Propulsão (fogo)
    ctx.fillStyle="orange";
    ctx.beginPath();
    ctx.moveTo(boss.x + boss.width/2 - 10, boss.y + boss.height);
    ctx.lineTo(boss.x + boss.width/2 + 10, boss.y + boss.height);
    ctx.lineTo(boss.x + boss.width/2, boss.y + boss.height + 20 + wingOffset);
    ctx.closePath();
    ctx.fill();

    // Balas do chefe
    boss.bullets.forEach(b=>{ ctx.fillStyle=b.color; ctx.fillRect(b.x,b.y,b.width,b.height); });
}

let specialCharge = 0;      // barra de carga
const specialMax = 300;     // frames necessários para encher
let specialActive = false;  // efeito ativo

if(!specialActive){
    specialCharge++;
    if(specialCharge>specialMax) specialCharge=specialMax;
}

// ativar efeito especial com SHIFT
if(keys["Shift"] && specialCharge===specialMax && !specialActive){
    specialActive=true;
    specialCharge=0;
    // aumenta a pontuação 20 pontos imediatamente
    score += 20; 
    updateScoreLives();
    // efeito visual RGB por 2s
    rgbEffect=true;
    setTimeout(()=>{ rgbEffect=false; player.color="#00ffea"; specialActive=false; },2000);

    // --- EFEITO ESPECIAL ---
let specialCharge = 0;
let specialMax = 300; // metade do valor original, mais rápido
let specialActive = false;

// --- dentro do loop principal (update) ---
if(!specialActive){
    specialCharge += 2; // aumenta mais rápido a cada frame
    if(specialCharge > specialMax) specialCharge = specialMax;
}


}

// barra de carga especial
ctx.fillStyle="gray"; 
ctx.fillRect(10,canvas.height-20,150,10); // fundo
ctx.fillStyle="cyan"; 
ctx.fillRect(10,canvas.height-20,150*(specialCharge/specialMax),10); // preenchimento
ctx.strokeStyle="white"; ctx.strokeRect(10,canvas.height-20,150,10);


if(rgbEffect){ 
    player.color=`hsl(${rgbHue},100%,50%)`; 
    rgbHue=(rgbHue+5)%360; 
}



// --- START ---
update();

