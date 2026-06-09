const input = document.getElementById('pokemonInput');
const searchBtn = document.getElementById('searchBtn');
const card = document.getElementById('card');
const errorDiv = document.getElementById('error');



searchBtn.addEventListener('click', fetchPokemon);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') fetchPokemon();
});

async function fetchPokemon() {
  const query = input.value.trim().toLowerCase();
  if (!query) return;

  

  card.classList.add('hidden');
  errorDiv.classList.add('hidden');
  searchBtn.textContent = 'Loading...';
  searchBtn.disabled = true;

  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);

    if (!response.ok) {
      throw new Error(`Pokémon "${query}" not found.`);
    }

    const data = await response.json();
    displayPokemon(data);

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
    const maxStat = 255;
    const percent = Math.round((base_stat / maxStat) * 100);

    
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
