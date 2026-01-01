const dbg = (x) => console.log(x) || x;

const displayImage = (buffer) => {
  const CHUNK_SIZE = 4096;

  for (let i = 0; i < buffer.length; i += CHUNK_SIZE) {
    const b64 = btoa(String.fromCharCode(...buffer.slice(i, i + CHUNK_SIZE)));
    const isLast = i + CHUNK_SIZE >= buffer.length;

    const esc = `\x1b_Gf=100,a=T,m=${isLast ? 0 : 1};${b64}\x1b\\`;
    Deno.stdout.writeSync(new TextEncoder().encode(esc));
  }
};

const readImage = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch image");

  const arrayBuffer = await res.arrayBuffer();
  return new Uint8Array(arrayBuffer);
};

const fetchData = async (path) => {
  const res = await fetch(path);
  if (!res.ok) return;

  return await res.json();
};

const showTypes = (types) => {
  console.log();
  const typesData = [];

  for (const type of types) {
    typesData.push(type.type.name);
  }

  console.log(`Type(s) :-`, typesData.join(", "));
};

const showAbilities = (abilities) => {
  console.log();
  const ablilityData = [];

  for (const ability of abilities) {
    ablilityData.push(ability.ability.name);
  }

  console.log(`Ablity(s) :-`, ablilityData.join(", "));
};

const showMoves = (moves) => {
  console.log();
  const moveData = [];

  for (const move of moves) {
    moveData.push(move.move.name);
  }

  console.log(`Move(s) :-`, moveData.join(", "));
};

const showStats = (stats) => {
  console.log();
  const statData = [];

  for (const stat of stats) {
    statData.push(`${stat.stat.name} : ${stat.base_stat}`);
  }

  console.log(`Stat(s) :-`, statData.join(", "));
};

const showDetails = async (pokemonData) => {
  console.log();
  console.log(`Id : ${pokemonData.id}`);
  console.log(`Name : ${pokemonData.name}`);

  const imageUrl =
    pokemonData.sprites.other["official-artwork"].front_default ??
      pokemonData.sprites.front_default;

  const imageBuffer = await readImage(imageUrl);
  displayImage(imageBuffer);
  showTypes(pokemonData.types);
  showAbilities(pokemonData.abilities);
  showMoves(pokemonData.moves);
  showStats(pokemonData.stats);
};

const askInput = () => prompt("Give name or Id of a Pokemon:- ");

const main = async () => {
  const input = askInput().trim().toLowerCase();
  if (!input) return;

  const pokemonData = await fetchData(
    `https://pokeapi.co/api/v2/pokemon/${input}`,
  );

  if (!pokemonData) return;

  await showDetails(pokemonData);
};

main();
