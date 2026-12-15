(function () {
  "use strict";

  function escapeHtml(value) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function inlineMarkdown(value) {
    let text = escapeHtml(value);
    const linkPlaceholders = [];

    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, function (_, label, url) {
      const placeholder = "\u0000LINK" + linkPlaceholders.length + "\u0000";
      linkPlaceholders.push('<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + "</a>");
      return placeholder;
    });
    text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
    text = text.replace(/(https?:\/\/[^\s<]+)/g, function (url) {
      const cleanUrl = url.replace(/[),.;]+$/, "");
      const suffix = url.slice(cleanUrl.length);
      return '<a href="' + cleanUrl + '" target="_blank" rel="noopener noreferrer">' + cleanUrl + "</a>" + suffix;
    });
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    linkPlaceholders.forEach(function (link, index) {
      text = text.replace("\u0000LINK" + index + "\u0000", link);
    });

    return text;
  }

  function parseTable(lines, startIndex) {
    const header = lines[startIndex].replace(/^\||\|$/g, "").split("|").map(function (cell) {
      return inlineMarkdown(cell.trim());
    });
    let index = startIndex + 2;
    const rows = [];

    while (index < lines.length) {
      const line = lines[index].trim();
      if (!line.startsWith("|")) break;
      const cells = line.replace(/^\||\|$/g, "").split("|").map(function (cell) {
        return inlineMarkdown(cell.trim());
      });
      rows.push(cells);
      index += 1;
    }

    let html = '<div class="credits-table-wrap"><table class="credits-table"><thead><tr>';
    header.forEach(function (cell) { html += "<th>" + cell + "</th>"; });
    html += "</tr></thead><tbody>";
    rows.forEach(function (row) {
      html += "<tr>";
      row.forEach(function (cell) { html += "<td>" + cell + "</td>"; });
      html += "</tr>";
    });
    html += "</tbody></table></div>";

    return { html: html, nextIndex: index };
  }

  function markdownToHtml(markdown) {
    const lines = markdown.replace(/\r\n/g, "\n").trim().split("\n");
    let html = "";
    let index = 0;

    while (index < lines.length) {
      const line = lines[index].trim();

      if (!line) {
        index += 1;
        continue;
      }

      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        const level = Math.min(heading[1].length, 6);
        html += "<h" + level + ">" + inlineMarkdown(heading[2]) + "</h" + level + ">";
        index += 1;
        continue;
      }

      if (line.startsWith("|") && lines[index + 1] && /^\|\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?$/.test(lines[index + 1].trim())) {
        const table = parseTable(lines, index);
        html += table.html;
        index = table.nextIndex;
        continue;
      }

      if (/^[-*]\s+/.test(line)) {
        html += "<ul>";
        while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
          html += "<li>" + inlineMarkdown(lines[index].trim().replace(/^[-*]\s+/, "")) + "</li>";
          index += 1;
        }
        html += "</ul>";
        continue;
      }

      const paragraph = [];
      while (index < lines.length) {
        const next = lines[index].trim();
        if (!next || /^(#{1,6})\s+/.test(next) || next.startsWith("|") || /^[-*]\s+/.test(next)) break;
        paragraph.push(next);
        index += 1;
      }
      html += "<p>" + inlineMarkdown(paragraph.join(" ")) + "</p>";
    }

    return html;
  }

  async function loadCredits() {
    const container = document.getElementById("sound-credits-content");
    if (!container) return;

    try {
      const response = await fetch("../audio/samples/CREDITS.md", {
        headers: { Accept: "text/markdown,text/plain,*/*" }
      });
      if (!response.ok) throw new Error("Credits file returned " + response.status);

      const markdown = await response.text();
      container.innerHTML = markdownToHtml(markdown);
    } catch (error) {
      container.innerHTML =
        '<p class="credits-error">The sound credits could not be loaded. ' +
        'Please view <a href="../audio/samples/CREDITS.md" target="_blank" rel="noopener noreferrer">CREDITS.md</a>.</p>';
    }
  }

  document.addEventListener("DOMContentLoaded", loadCredits);
})();
