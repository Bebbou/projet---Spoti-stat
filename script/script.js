/* CHARTRE.js*/
function musicDashboard() {
  return {
    data: [],

    async init() {
      await this.loadData();
      this.renderArtistsChart();
      this.renderGenresChart();
    },

    async loadData() {
      try {
        const response = await fetch('data/data.json');
        this.data = await response.json();
      } catch (error) {
        console.error('Erreur chargement JSON :', error);
      }
    },

    // Récupère le nom de l'artiste principal du morceau
    getArtistName(track) {
      return track.artists?.[0]?.name || 'Inconnu';
    },

    // Récupère les genres depuis l'artiste enrichi (artists[] du morceau)
    getTrackGenres(track) {
      const genres = (track.artists || []).flatMap(a => a.genres || []);
      if (genres.length) return [...new Set(genres)];
      return ['Inconnu'];
    },

    renderArtistsChart() {
      const artistCount = {};
      this.data.forEach(track => {
        const name = this.getArtistName(track);
        artistCount[name] = (artistCount[name] || 0) + 1;
      });

      const sorted = Object.entries(artistCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      new Chart(document.getElementById('artistsChart'), {
        type: 'bar',
        data: {
          labels: sorted.map(e => e[0]),
          datasets: [{
            label: 'Nombre de morceaux',
            data: sorted.map(e => e[1]),
            backgroundColor: '#9ec5fe',
            borderColor: '#0d6efd',
            borderWidth: 1,
          }],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            title: { display: true, text: 'Top 10 des artistes (nombre de morceaux)' },
          },
          scales: { x: { beginAtZero: true } },
        },
      });
    },

    renderGenresChart() {
      const genreCount = {};
      this.data.forEach(track => {
        this.getTrackGenres(track).forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1;
        });
      });

      const sorted = Object.entries(genreCount).sort((a, b) => b[1] - a[1]);

      new Chart(document.getElementById('genresChart'), {
        type: 'pie',
        data: {
          labels: sorted.map(e => e[0]),
          datasets: [{
            data: sorted.map(e => e[1]),
            backgroundColor: [
              '#f78fb3','#63cdda','#f7d794','#778beb','#cf6a87',
              '#f8a5c2','#596275','#82ccdd','#d1ccc0','#a29bfe',
            ],
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: { display: true, text: 'Distribution des genres musicaux' },
            legend: { position: 'right' },
          },
        },
      });
    },
  };
}
let songs = [];

async function loadSongs() {
  try {
    const response = await fetch('data/data.json');
    const data = await response.json();

    // Chaque entrée du JSON est directement un morceau
    songs = data.map(item => ({
      titre:   item.name,
      artiste: (item.artists || []).map(a => a.name).join(', ') || 'Inconnu',
      album:   item.album?.name || 'Inconnu',
      spotify: item.external_urls?.spotify || '#',
    }));

    displaySongs(songs);
  } catch (error) {
    console.error('Erreur chargement des morceaux :', error);
  }
}

function displaySongs(data) {
  const tbody = document.getElementById('YIPPETABLEAU');
  if (!tbody) return;

  tbody.innerHTML = data.map(song => `
    <tr>
      <td>${song.titre}</td>
      <td>${song.artiste}</td>
      <td>${song.album}</td>
      <td class="text-end">
        <a href="${song.spotify}" target="_blank" rel="noopener"
           class="btn btn-primary btn-sm">
          ⓘ Détails
        </a>
      </td>
    </tr>
  `).join('');
}

// Filtre en temps réel
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const q = this.value.toLowerCase();
      const filtered = songs.filter(s =>
        s.titre.toLowerCase().includes(q) ||
        s.artiste.toLowerCase().includes(q) ||
        s.album.toLowerCase().includes(q)
      );
      displaySongs(filtered);
    });
  }

  loadSongs();
});

