/* rendu/code-extraits.js — suite des extraits tapés par le faux éditeur (même format que CODE_SRC, 46 caractères par ligne au plus) */
'use strict';
CODE_SRC.push(
 ()=>['ChipService.cs',`public sealed class ChipService(ILogger log)
{
    public async Task<int> RunAsync(Chip chip)
    {
        var jobs = chip.Cores
            .Where(c => c.Temp < ${ctN(70,85)})
            .Select(c => c.ExecuteAsync());
        var done = await Task.WhenAll(jobs);
        return done.Sum();
    }
}`,`La génération a réussi. 0 erreur`],
 ()=>{const p=ctN(5000,5999);return['Program.cs',`var app = WebApplication.Create(args);

app.MapGet("/tokens/{id:int}", (int id) =>
    Results.Ok(new { id, prix = 0.${ctN(10,99)} }));

app.MapPost("/infer", Neuron.InferAsync);

app.Run("http://garage:${p}");`,`info: écoute sur le port ${p}`]},
 ()=>['Dashboard.razor',`@page "/puce"
<h1>NEURON-${S.tapeouts}</h1>
<p>@temp °C sur @cores cœurs</p>
<button @onclick="Boost">Overclock</button>

@code {
    int cores = ${S.cl[0].cores};
    double temp = ${T.temp.toFixed(1)};
    void Boost() => temp += ${ctN(2,9)};
}`,`✓ rechargement à chaud : ${ctN(40,300)} ms`],
 ()=>['dma.c',`static int dma_copy(void *dst, void *src) {
  dma_reg->src = (uint32_t) src;
  dma_reg->dst = (uint32_t) dst;
  dma_reg->len = ${ctP([256,512,1024,4096])};
  dma_reg->ctl = DMA_START | DMA_IRQ;
  while (!(dma_reg->status & DMA_DONE))
    cpu_relax();
  return 0;
}`,`✓ ${ctN(2,24)}.${ctN(0,9)} Go/s mesurés`],
 ()=>['shader.wgsl',`@compute @workgroup_size(${ctP([8,16,32,64])})
fn main(@builtin(workgroup_id) id: vec3u) {
  let i = id.x;
  let w = weights[i] * input[i];
  output[i] = max(w + bias, 0.0);
}`,`✓ pipeline créé, ${ctN(1,6)} passes`],
 ()=>['worker.go',`func worker(in <-chan Req, out chan<- Tok) {
  for r := range in {
    t, err := infer(r)
    if err != nil {
      log.Println("perdu:", r.ID)
      continue
    }
    out <- t
  }
}`,`ok  forge/worker  0.${ctN(100,999)}s`],
 ()=>['uart.vhd',`process(clk)
begin
  if rising_edge(clk) then
    if rst = '1' then
      count <= 0;
    elsif count = ${ctN(100,999)} then
      tx <= data(idx);
    end if;
  end if;
end process;`,`✓ simulation : ${ctN(1,40)} µs sans erreur`],
 ()=>['pipeline.yml',`# du garage à la production
name: tape-out
steps:
  - run: lint --strict
  - run: simulate --cycles ${ctN(1,9)}000000
  - run: route --layers ${ctN(6,16)}
  - run: sign --key garage
timeout: ${ctN(10,90)}`,`✓ 4 étapes sur 4`],
 ()=>['Dockerfile',`FROM forge/base:${ctN(1,9)}.${ctN(0,9)}
WORKDIR /srv/neuron
COPY model.bin .
ENV CORES=${S.cl[0].cores}
EXPOSE ${ctN(3000,9000)}
CMD ["./serve", "--quantize", "int8"]`,`image ${ctHex(12)} créée`],
 ()=>['raid_log.sql',`-- d'où viennent les attaques ?
SELECT region, COUNT(*) AS paquets
FROM raids
WHERE bloque = ${ctP(['true','false'])}
GROUP BY region
HAVING COUNT(*) > ${ctN(10,500)}
ORDER BY paquets DESC;`,`${ctN(2,14)} régions suspectes`],
 ()=>['quantize.py',`def quantize(w, bits=${ctP([4,8])}):
    # moins de bits, moins de watts
    lim = 2 ** (bits - 1) - 1
    scale = abs(w).max() / lim
    q = (w / scale).round()
    return q.astype("int8"), scale

save(quantize(load("neuron.bin")))`,`${ctN(12,48)} Go -> ${ctN(2,9)} Go`],
 ()=>['beam.py',`def beam(model, prompt, width=${ctN(2,8)}):
    pool = [(0.0, prompt)]
    while not pool[0][1].done:
        pool = sorted(
            (s + p, seq + tok)
            for s, seq in pool
            for tok, p in model.top(seq)
        )[-width:]
    return pool[-1]`,`« bonjour, Maya. »`],
 ()=>['arena.zig',`const std = @import("std");

pub fn alloc(self: *Arena, n: usize) ![]u8 {
    const end = self.used + n;
    if (end > ${2**ctN(10,16)}) return error.Full;
    defer self.used = end;
    return self.buf[self.used..end];
}`,`All ${ctN(5,60)} tests passed.`],
 ()=>['ring.rs',`impl<T: Copy> Ring<T> {
    pub fn push(&mut self, v: T) -> bool {
        let next = (self.head + 1) % ${2**ctN(4,10)};
        if next == self.tail {
            return false; // tampon plein
        }
        self.buf[self.head] = v;
        self.head = next;
        true
    }
}`,`✓ cargo test : ${ctN(4,40)} réussis`],
 ()=>['Chip.kt',`data class Chip(val id: Int, var temp: Double)

fun List<Chip>.coolest() =
    filter { it.temp < ${ctN(60,82)}.0 }
        .minByOrNull { it.temp }

fun main() {
    val lot = List(${ctN(4,64)}) { Chip(it, 22.0) }
    println(lot.coolest())
}`,`Chip(id=${ctN(0,60)}, temp=${ctN(22,59)}.${ctN(0,9)})`],
 ()=>['Sensor.swift',`struct Sensor {
    let pin: Int
    var last = 0.0

    mutating func read() -> Double {
        last = adc(pin) * 0.${ctN(100,999)}
        return last
    }
}`,`capteur ${ctN(1,16)} : ${T.temp.toFixed(1)} °C`],
 ()=>['drone.lua',`-- retour automatique au hangar
function onTick(drone)
  if drone.battery < ${ctN(12,30)} then
    drone:goTo(home)
  elseif drone.cargo >= ${ctN(40,90)} then
    drone:unload()
  end
end`,`drone ${ctN(1,12)} : en route`],
 ()=>['Fan.java',`public class Fan implements Runnable {
  private volatile int rpm = ${ctN(8,30)*100};

  public void run() {
    while (!Thread.interrupted()) {
      rpm = Pid.step(rpm, Sensor.read());
      Pwm.write(rpm);
    }
  }
}`,`BUILD SUCCESSFUL in ${ctN(1,9)}s`],
 ()=>['attention.jl',`# produit scalaire normalisé
function attention(Q, K, V)
    d = size(K, 1)
    A = softmax(K' * Q ./ sqrt(d))
    return V * A
end

@time attention(q, k, v)`,`0.${ctN(1000,9999)} seconds`],
 ()=>['router.ex',`def handle_call({:infer, req}, from, state) do
  node = pick(state.nodes)
  send(node, {:run, req, from})
  {:noreply, %{state | n: state.n + 1}}
end`,`nœud forge@${ctHex(4)} connecté`],
 ()=>['fusion.hs',`-- fusionne deux files triées
merge :: Ord a => [a] -> [a] -> [a]
merge xs [] = xs
merge [] ys = ys
merge (x:xs) (y:ys)
  | x <= y    = x : merge xs (y:ys)
  | otherwise = y : merge (x:xs) ys`,`Ok, 1 module loaded.`],
 ()=>['monitor.ps1',`# alerte si un cœur chauffe trop
$cores = Get-ForgeCore -Chip ${ctN(0,9)}
$cores | Where-Object Temp -gt ${ctN(70,84)} |
  ForEach-Object {
    Set-ForgeClock -Id $_.Id -Ghz 1.${ctN(0,9)}
    Write-Warning "coeur $($_.Id) ralenti"
  }`,`AVERTISSEMENT : cœur ${ctN(0,15)} ralenti`],
 ()=>['panel.css',`.core {
  display: grid;
  border: 1px solid #3dffa0;
  animation: pulse ${ctN(2,9)}00ms infinite;
}
.core.hot {
  box-shadow: 0 0 ${ctN(8,40)}px #ff4d5e;
}`,`✓ ${ctN(1,9)}.${ctN(0,9)} Ko après compression`],
 ()=>['netlist.sp',`* inverseur CMOS, coin typique
M1 out in vdd vdd pmos W=${ctN(2,9)}u L=0.1u
M2 out in 0   0   nmos W=${ctN(1,4)}u L=0.1u
C1 out 0 ${ctN(1,20)}f
V1 vdd 0 1.${ctN(0,8)}
.tran 1p ${ctN(2,20)}n
.end`,`délai ${ctN(4,40)} ps, fuite ${ctN(1,90)} nA`],
 ()=>['Makefile',`CC = forge-gcc
CFLAGS = -O3 -march=neuron${S.tapeouts}

chip.bin: boot.o alu.o cache.o
  $(CC) $(CFLAGS) -o $@ $^

flash: chip.bin
  ./flash --addr 0x${ctHex(6)} $<`,`make: « chip.bin » est à jour`],
 ()=>['interrupt.s',`# gestionnaire d'interruption RISC-V
trap:
  csrr t0, mcause
  li   t1, ${ctN(2,15)}
  bne  t0, t1, fault
  lw   a0, ${ctN(1,30)*4}(sp)
  jal  ra, wake_core
  mret`,`irq ${ctN(1,31)} traitée en ${ctN(8,60)} cycles`],
 ()=>['orbit.ts',`// fenêtre de liaison avec le satellite
export const inView = (sat: Sat, t = 0) => {
  const a = (t / sat.period) * 2 * Math.PI;
  const h = Math.sin(a) * sat.altitude;
  return h > ${ctN(120,480)};
};`,`prochain passage dans ${ctN(3,88)} min`],
 ()=>{const h=ctHex(7);return['commit.sh',`# il est ${ctN(1,4)} h du matin
git switch -c fix/cache-l${ctN(1,3)}
git add src/cache
git commit -m "corrige un bug, en crée deux"
git push origin HEAD`,`[fix ${h}] ${ctN(1,9)} fichiers modifiés`]}
);
