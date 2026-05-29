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
        const response = await fetch('./data/data.json');
        this.data = await response.json();
      } catch (error) {
        console.error('Erreur chargement JSON :', error);
      }
    },

    renderArtistsChart() {

      const artistCount = {};

      this.data.forEach(song => {

        const artist = song.artist;

        if (!artistCount[artist]) {
          artistCount[artist] = 0;
        }

        artistCount[artist]++;
      });

      const sortedArtists = Object.entries(artistCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      const labels = sortedArtists.map(item => item[0]);
      const values = sortedArtists.map(item => item[1]);

      new Chart(document.getElementById('artistsChart'), {

        type: 'bar',

        data: {
          labels: labels,

          datasets: [{
            label: 'Nombre de morceaux',
            data: values,
            backgroundColor: '#9ec5fe',
            borderColor: '#0d6efd',
            borderWidth: 1
          }]
        },

        options: {

          indexAxis: 'y',

          responsive: true,
          maintainAspectRatio: false,

          plugins: {

            legend: {
              display: false
            },

            title: {
              display: true,
              text: 'Top 10 des artistes (nombre de morceaux)'
            }
          },

          scales: {
            x: {
              beginAtZero: true
            }
          }
        }
      });
    },

    renderGenresChart() {

      const genreCount = {};

      this.data.forEach(song => {

        const genre = song.genre;

        if (!genreCount[genre]) {
          genreCount[genre] = 0;
        }

        genreCount[genre]++;
      });

      const labels = Object.keys(genreCount);
      const values = Object.values(genreCount);

      new Chart(document.getElementById('genresChart'), {

        type: 'pie',

        data: {

          labels: labels,

          datasets: [{
            data: values,

            backgroundColor: [
              '#f78fb3',
              '#63cdda',
              '#f7d794',
              '#778beb',
              '#cf6a87',
              '#f8a5c2',
              '#596275',
              '#82ccdd'
            ]
          }]
        },

        options: {

          responsive: true,
          maintainAspectRatio: false,

          plugins: {

            title: {
              display: true,
              text: 'Distribution des genres musicaux'
            },

            legend: {
              position: 'right'
            }
          }
        }
      });
    }
  }
}