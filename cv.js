if (location.protocol === "file:") {
  for (const a of document.querySelectorAll('a[href="./"]')) a.href = "index.html";
}
document.querySelector("#print").onclick = () => window.print();
