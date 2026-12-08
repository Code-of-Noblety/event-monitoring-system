    async function loadOverview() {
        var ev = currentEvent();

        overviewData = {
          ev: ev,
          total: 0,
          present: 0,
          absent: 0,
          registered: 0,
          regCounts: [],
          recentAttendance: []
        }

      if (ev) {
        const eventStatus = eventEnded(ev)
        
        overviewData.total = (attendance || []).length;
        for (let i = 0; i < attendance.length; i++) {
          const status = getRegistrationStatus(attendance[i], eventStatus)
          if (status === "Present") {
            overviewData.present++
          } else if (status === "Absent") {s
            overviewData.absent++
          } else if (status === "Registered") {
            overviewData.registered++
          }
        }
      }

      const regCounts = await apiRequest(overviewAPI.getRegistrationCounts());
      if (regCounts) overviewData.regCounts = regCounts;

      const recentAttendance = await apiRequest(overviewAPI.getRecentAttendance(ev.eventId));
      if (recentAttendance) overviewData.recentAttendance = recentAttendance;

      renderOverview();
    }
    
    function renderOverview() {
      const ev = overviewData.ev
      const total = overviewData.total, present = overviewData.present, wait = overviewData.registered, absent = overviewData.absent;
      var pct = total ? Math.round(present / total * 100) : 0;

      $("ov-total").textContent = total;
      $("ov-present").textContent = present;
      $("ov-rate").textContent = pct + "% attendance";
      $("ov-wait").textContent = wait;
      $("ov-students").textContent = students.length;
      $("ov-events").textContent = events.length + " event(s)";

      $("ov-tag").textContent = ev && getEventStatus(ev) == "Ongoing" ? "LIVE NOW" : (ev ? getEventStatus(ev) : "NO EVENT");
      $("ov-name").textContent = ev ? ev.name : "No ongoing event yet";
      $("ov-info").textContent = ev ? "📅 " + formatDateTime(ev.startDate) + "   📍 " + (ev.venue ? ev.venue : "No venue") : "";
      $("ov-pct").textContent = pct;
      $("ov-fill").style.width = pct + "%";
      $("ov-count").textContent = present + " / " + total;
      $("ov-m-present").textContent = present;
      $("ov-m-absent").textContent = absent;
      $("ov-m-wait").textContent = wait;

      // bar chart
      var max = 1;
      var chart = ""

      regCounts = overviewData.regCounts
      for (var i = 0; i < regCounts.length; i++) {
        var n = regCounts[i].count;
        if (n > max) { max = n; }
      }

      for (var j = 0; j < regCounts.length; j++) {
        var count = regCounts[j].count
        var eventName = regCounts[j].eventName

        chart += '<div class="bar-group"><div class="bar" title="' + count + ' registered" style="height: ' + (count / max * 100) + '%"></div>' + 
        '<span>' + esc(eventName) + '</span>' + 
        '<span>' + esc(count) + ' registration(s)</span></div>';
      }

      $("ov-chart").innerHTML = chart;

      // recent registrations
      var rows = "";
      var list = overviewData.recentAttendance;
      for (var k = 0; k < list.length; k++) {
        s = list[k]
        rows += 
          '<tr><td>' + esc(s.surname) + ', ' + esc(s.firstName) + (s.middleName ? ' ' + esc(s.middleName) : '') + '<br></td>' +
          '<td>' + 'BSCS ' + esc(s.yearLevel) + '-' + esc(s.section) + '</td><td>' + (s.attendanceDate ? esc(formatDateTime(s.attendanceDate)) : "—") + '</td>'
      }
      $("ov-recent").innerHTML = rows || '<tr><td colspan="4">No attendance yet.</td></tr>';
    }
