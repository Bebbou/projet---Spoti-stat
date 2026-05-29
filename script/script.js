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

    getArtistNames(track) {
      const artists = track.artists || track.album?.artists || [];
      const names = artists
        .map(artist => artist?.name || artist?.id)
        .filter(Boolean);
      return names.length ? names : ['Inconnu'];
    },

    getTrackGenres(track) {
      const artistGenres = (track.artists || []).flatMap(artist => artist.genres || []);
      if (artistGenres.length > 0) {
        return [...new Set(artistGenres.filter(Boolean))];
      }

      const albumArtistGenres = (track.album?.artists || []).flatMap(artist => artist.genres || []);
      if (albumArtistGenres.length > 0) {
        return [...new Set(albumArtistGenres.filter(Boolean))];
      }

      const albumGenres = track.album?.genres || [];
      if (albumGenres.length > 0) {
        return [...new Set(albumGenres.filter(Boolean))];
      }

      return ['Inconnu'];
    },

    renderArtistsChart() {
      const artistCount = {};

      this.data.forEach(track => {
        this.getArtistNames(track).forEach(artistName => {
          artistCount[artistName] = (artistCount[artistName] || 0) + 1;
        });
      });

      const sortedArtists = Object.entries(artistCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      const labels = sortedArtists.map(entry => entry[0]);
      const values = sortedArtists.map(entry => entry[1]);

      new Chart(document.getElementById('artistsChart'), {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Nombre de morceaux',
              data: values,
              backgroundColor: '#9ec5fe',
              borderColor: '#0d6efd',
              borderWidth: 1,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            title: {
              display: true,
              text: "Top 10 des artistes (nombre de morceaux)",
            },
          },
          scales: {
            x: { beginAtZero: true },
          },
        },
      });
    },

    renderGenresChart() {
      const genreCount = {};

      this.data.forEach(track => {
        this.getTrackGenres(track).forEach(genre => {
          const cleanGenre = genre || 'Inconnu';
          genreCount[cleanGenre] = (genreCount[cleanGenre] || 0) + 1;
        });
      });

      const sortedGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]);
      const labels = sortedGenres.map(entry => entry[0]);
      const values = sortedGenres.map(entry => entry[1]);

      new Chart(document.getElementById('genresChart'), {
        type: 'pie',
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: [
                '#f78fb3',
                '#63cdda',
                '#f7d794',
                '#778beb',
                '#cf6a87',
                '#f8a5c2',
                '#596275',
                '#82ccdd',
                '#d1ccc0',
                '#a29bfe',
              ],
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: 'Distribution des genres musicaux',
            },
            legend: {
              position: 'right',
            },
          },
        },
      });
    },
  };
}