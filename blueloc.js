function girar() {

    let roleta = document.getElementById("roleta");

    let graus = Math.floor(Math.random() * 3600);

    roleta.style.transform = "rotate(" + graus + "deg)";
}