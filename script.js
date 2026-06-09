const input = document.getElementById('pokemonInput');
const searchBtn = document.getElementById('searchBtn');
const card = document.getElementById('card');
const errorDiv = document.getElementById('error');
const grid = document.getElementById('pokemon-grid');

// Total Pokémon in the national dex (from teh 1st gen to the 9th)
const TOTAL_POKEMON = 1025;

// This is tthe function that will allow the user to search on button click or Enter key
searchBtn.addEventListener('click', fetchPokemon);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') fetchPokemon();
});



async function fetchPokemon(nameOverride) {
  const query = (nameOverride || input.value).trim().toLowerCase();
  if (!query) return;

  
  card.classList.add('hidden');
  errorDiv.classList.add('hidden');
  searchBtn.textContent = 'Loading...';
  searchBtn.disabled = true;

  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
    if (!response.ok) throw new Error(`Pokémon "${query}" not found.`);
    const data = await response.json();
    displayPokemon(data);

    
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });

  
    grid.style.marginTop = '32px';

  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.classList.remove('hidden');
  } finally {
    searchBtn.textContent = 'Search';
    searchBtn.disabled = false;
  }
}



function displayPokemon(data) {
  document.getElementById('name').textContent = data.name;
  document.getElementById('id-label').textContent = `#${String(data.id).padStart(4, '0')}`;


  const sprite =
    data.sprites.other?.['official-artwork']?.front_default ||
    data.sprites.front_default;
  document.getElementById('sprite').src = sprite;
  document.getElementById('sprite').alt = data.name;

  
  const typesContainer = document.getElementById('types');
  typesContainer.innerHTML = '';
  data.types.forEach(({ type }) => {
    const span = document.createElement('span');
    span.className = `tag type-${type.name}`;
    span.textContent = type.name;
    typesContainer.appendChild(span);
  });

  


  const statsContainer = document.getElementById('stats');
  statsContainer.innerHTML = '';
  data.stats.forEach(({ stat, base_stat }) => {
    const percent = Math.round((base_stat / 255) * 100);
    let barColor = '#4caf50';
    if (base_stat < 50) barColor = '#f44336';
    else if (base_stat < 80) barColor = '#ff9800';

    statsContainer.innerHTML += `
      <div class="stat-row">
        <span class="stat-label">${stat.name.replace('-', ' ')}</span>
        <div class="stat-bar-bg">
          <div class="stat-bar" style="width: ${percent}%; background: ${barColor};"></div>
        </div>
        <span class="stat-value">${base_stat}</span>
      </div>
    `;
  });

  document.getElementById('height').textContent = `${(data.height / 10).toFixed(1)} m`;
  document.getElementById('weight').textContent = `${(data.weight / 10).toFixed(1)} kg`;

  const abilitiesContainer = document.getElementById('abilities');
  abilitiesContainer.innerHTML = '';
  data.abilities.forEach(({ ability, is_hidden }) => {
    const span = document.createElement('span');
    span.className = 'tag-ability';
    span.textContent = is_hidden ? `${ability.name} (hidden)` : ability.name;
    abilitiesContainer.appendChild(span);
  });

  card.classList.remove('hidden');
}



// this is the random grid generator section

function getRandomIds(count, max) {
  const ids = new Set();
  while (ids.size < count) {
    ids.add(Math.floor(Math.random() * max) + 1);
  }
  return [...ids];
}

function getTypeColor(typeName) {
  const colors = {
    fire: '#fd7d24', water: '#4592c4', grass: '#9bcc50', electric: '#eed535',
    psychic: '#f366b9', ice: '#51c4e7', dragon: '#6a6fca', dark: '#707070',
    fairy: '#fdb9e9', normal: '#a4acaf', fighting: '#d56723', flying: '#3dc7ef',
    poison: '#b97fc9', ground: '#f7de3f', rock: '#a38c21', bug: '#729f3f',
    ghost: '#7b62a3', steel: '#9eb7b8',
  };
  return colors[typeName] || '#aaa';
}

function createMiniCard(data) {
  const sprite = data.sprites.front_default;

  const miniCard = document.createElement('div');
  miniCard.className = 'mini-card';

  const typeBadges = data.types.map(({ type }) =>
    `<span class="mini-type" style="background:${getTypeColor(type.name)}">${type.name}</span>`
  ).join('');

  miniCard.innerHTML = `
    <img src="${sprite}" alt="${data.name}" />
    <div class="mini-name">${data.name}</div>
    <div class="mini-id">#${String(data.id).padStart(4, '0')}</div>
    <div class="mini-types">${typeBadges}</div>
  `;



  miniCard.addEventListener('click', () => {
    input.value = data.name;
    fetchPokemon(data.name);
  });

  return miniCard;
}



async function loadRandomGrid() {
  const ids = getRandomIds(55, TOTAL_POKEMON);


  const results = await Promise.allSettled(
    ids.map(id => fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then(r => r.json()))
  );

  results.forEach(result => {
    if (result.status === 'fulfilled') {
      grid.appendChild(createMiniCard(result.value));
    }
  });
}


loadRandomGrid();