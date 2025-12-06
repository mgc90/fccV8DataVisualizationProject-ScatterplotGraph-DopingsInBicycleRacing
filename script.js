dataUrl = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json";
fetch(dataUrl)
      .then(res => res.json())
      .then(json => {
        /*data = json.map(d => ({
          time: d.Time, 
          place: d[1], 
          name: d[3],
          year: d[4],
          nation: d[5],   
          doping: d[6]  
        }));*/
        console.log(json)
        drawGraphic(json);
      })

      function toTimeDate(t) {
        const [m, s] = t.split(':').map(Number);
        return new Date(1970, 0, 1, 0, m, s); 
      }

      function drawGraphic(data) {
        const w = 900;
        const h = 500;
        const padding = 50;

        const years = data.map(d => d.Year);
        const minYear = d3.min(years);
        const maxYear = d3.max(years);
        const tooltip = d3.select('#tooltip');

        const xScale = d3.scaleTime()
                .domain([new Date(minYear - 1, 0, 1), new Date(maxYear + 1, 0, 1)])
                .range([padding, w - padding]);

        const yScale = d3.scaleLinear()
                .domain([d3.max(data, d => d.Seconds), d3.min(data, d => d.Seconds)])
                .range([h - padding, padding]);

        const xAxis = d3.axisBottom(xScale); 
        const yAxis = d3.axisLeft(yScale)
                .tickFormat(d => {
                const m = Math.floor(d / 60)
                const s = d % 60
                return `${m}:${String(s).padStart(2, '0')}`
            });

        const svg = d3.select('#chart')
            .attr('width', w)
            .attr('height', h);

            svg.append('g')
            .attr('id', 'x-axis')
            .attr('transform', 'translate(0, ' + (h - padding) + ')')
            .call(xAxis);

            svg.append('g')
            .attr('id', 'y-axis')
            .attr('transform', 'translate(' + padding + ', 0)')
            .call(yAxis);

            svg.selectAll('circle')
            .data(data)
            .enter()
            .append('circle')
            .attr('class', 'dot')
            .attr('data-xvalue', d => d.Year)
            .attr('data-yvalue', d => toTimeDate(d.Time))
            .attr('cx', d => xScale(new Date(d.Year, 0, 1)))
            .attr('cy', d => yScale(d.Seconds))
            .attr('r', 5)
            .attr('fill', d => {
              if(d.Doping == "") return "#e41a1c";
              else return "#377eb8";
            })
            .on('mouseover', (event, d) => {
              tooltip.style('opacity', 1)
              .style('left', (event.pageX + 15) + 'px')  
              .style('top', (event.pageY - 28) + 'px')
              .attr('data-year', d.Year)
              .html(`${d.Name}, ${d.Nationality}<br>
                Year: ${d.Year}, Time: ${d.Time}<br>${d.Doping}`)
            })
            .on('mouseleave', () => {
              tooltip.style('opacity', 0)
            });


            const legend = svg.append("g")
              .attr("id", "legend")
              .attr("transform", `translate(${w - padding * 5 }, ${padding})`);

            legend.append("rect")
              .attr("width", 18)
              .attr("height", 18)
              .attr("fill", "#e41a1c"); 

            legend.append("text")
              .attr("x", 24)
              .attr("y", 14)
              .text("Riders with doping allegations");

            legend.append("rect")
              .attr("y", 24)
              .attr("width", 18)
              .attr("height", 18)
              .attr("fill", "#377eb8"); 

            legend.append("text")
              .attr("x", 24)
              .attr("y", 38)
              .text("No doping allegations");


      }