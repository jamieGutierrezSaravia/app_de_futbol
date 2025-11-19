function buscarEquipo() {
  const nombre = document.getElementById('busqueda').value.trim();
  const resultado = document.getElementById('resultado');

  if (nombre.length === 0) {
    resultado.innerHTML = "<p class='mensaje'>Escribe un nombre de equipo para buscar.</p>";
    return;
  }

  resultado.innerHTML = "<p class='mensaje'>Buscando equipo...</p>";

  // 1. Buscar el equipo por nombre
  fetch(`https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(nombre)}`)
    .then(response => {
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      return response.json();
    })
    .then(data => {
      const equipos = data.teams;
      if (!equipos || equipos.length === 0) {
        resultado.innerHTML = "<p class='mensaje'>No se encontró el equipo.</p>";
        return;
      }

      // 2. Mostrar el primer equipo encontrado
      const team = equipos[0];
      resultado.innerHTML = `
        <div class="tarjeta">
          <h2>${team.strTeam}</h2>
          <p><strong>País:</strong> ${team.strCountry}</p>
          <p><strong>Estadio:</strong> ${team.strStadium}</p>
          <img src="${team.strTeamBadge}" alt="Escudo de ${team.strTeam}" class="logo">
        </div>
      `;

      // 3. Buscar jugadores del equipo usando su idTeam
      fetch(`https://www.thesportsdb.com/api/v1/json/3/lookup_all_players.php?id=${team.idTeam}`)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error ${res.status}`);
          return res.json();
        })
        .then(playerData => {
          const jugadores = playerData.player;
          if (!jugadores || jugadores.length === 0) {
            resultado.innerHTML += "<p class='mensaje'>No se encontraron jugadores.</p>";
            return;
          }

          resultado.innerHTML += "<h3>Jugadores:</h3>";
          jugadores.forEach(jugador => {
            const card = `
              <div class="tarjeta jugador">
                <h4>${jugador.strPlayer}</h4>
                <p><strong>Posición:</strong> ${jugador.strPosition}</p>
                <p><strong>Nacionalidad:</strong> ${jugador.strNationality}</p>
                ${jugador.strCutout ? `<img src="${jugador.strCutout}" alt="Foto de ${jugador.strPlayer}" class="jugador-foto">` : ""}
              </div>
            `;
            resultado.innerHTML += card;
          });
        })
        .catch(error => {
          console.error('Error al cargar jugadores:', error);
          resultado.innerHTML += "<p class='mensaje error'>Error al cargar los jugadores.</p>";
        });
    })
    .catch(error => {
      console.error('Error al cargar equipo:', error);
      resultado.innerHTML = "<p class='mensaje error'>Error al cargar los datos del equipo.</p>";
    });
}

