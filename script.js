let treeData = null;

let currentScale = 1;

const treeContainer = document.getElementById("tree");

const wrapper = document.getElementById("treeWrapper");

const popup = document.getElementById("memberPopup");

const popupImage = document.getElementById("popupImage");

const popupName = document.getElementById("popupName");

const popupGender = document.getElementById("popupGender");

const popupDetails = document.getElementById("popupDetails");

const loading = document.getElementById("loading");

const searchInput = document.getElementById("searchInput");

const contextMenu = document.getElementById("contextMenu");

let selectedMember = null;



async function loadTree(){

    const response = await fetch("family.json");

    treeData = await response.json();

    treeContainer.innerHTML = "";

    treeContainer.className = "tree";

    const root = document.createElement("ul");

    root.appendChild(createNode(treeData));

    treeContainer.appendChild(root);

    loading.style.display = "none";

}






function createNode(person){

    const li = document.createElement("li");



    const wrapper = document.createElement("div");



    if(person.spouse){

        wrapper.className = "spouse";

        wrapper.appendChild(createCard(person));

        wrapper.appendChild(createCard(person.spouse));

    }

    else{

        wrapper.appendChild(createCard(person));

    }



    li.appendChild(wrapper);



    if(person.children && person.children.length){

        const toggle = document.createElement("div");

        toggle.className = "toggle";

        toggle.innerHTML = "+";



        const children = document.createElement("ul");

        children.className = "children";



        person.children.forEach(child=>{

            children.appendChild(createNode(child));

        });



        toggle.onclick = ()=>{

            children.classList.toggle("active");



            if(children.classList.contains("active"))

                toggle.innerHTML = "-";

            else

                toggle.innerHTML = "+";



        };



        li.appendChild(toggle);

        li.appendChild(children);

    }



    return li;

}







function createCard(person){

    const card = document.createElement("div");



    card.className = "member " + person.gender;



    card.innerHTML =

    `

   <img
    src="${person.photo || 'images/person.png'}"
    alt="${person.name}"
    style="
        width:100px;
        height:100px;
        object-fit:cover;
        border-radius:50%;
        display:block;
        margin:0 auto 10px;
    "
    onerror="this.onerror=null; this.src='images/person.png';"
>



    <h3>${person.name}</h3>



    <p>${person.gender}</p>

    `;



    card.onclick = ()=>{

        showPopup(person);

    };



    card.oncontextmenu = (e)=>{

        e.preventDefault();

        selectedMember = person;

        contextMenu.style.display = "block";

        contextMenu.style.left = e.pageX + "px";

        contextMenu.style.top = e.pageY + "px";

    };

  card.ondblclick=()=>{

    let option=prompt(

`1 = Edit Member

2 = Add Child

3 = Add Spouse

4 = Delete Member`

);

    switch(option){

        case "1":

            editMember(person);

            break;

        case "2":

            addChild(person);

            break;

        case "3":

            addSpouse(person);

            break;

        case "4":

            deleteMember(person);

            break;

    }

};
return card;
}

function showPopup(person){

    popup.classList.add("show");



    popupImage.src = person.photo;

    popupName.innerHTML = person.name;

    popupGender.innerHTML = person.gender;

    popupDetails.innerHTML =

    person.details ||

    "No details available";

}






document.getElementById("closePopup").onclick = ()=>{

    popup.classList.remove("show");

};



document.getElementById("closeInfo").onclick = ()=>{

    popup.classList.remove("show");

};






window.onclick = function(e){

    if(e.target == popup)

        popup.classList.remove("show");



    contextMenu.style.display = "none";

};






document.getElementById("playVoice").onclick = ()=>{

    if(selectedMember==null) return;



    const audio = new Audio(selectedMember.voice);

    audio.play();

};






document.getElementById("playAudio").onclick = ()=>{

    if(selectedMember==null) return;



    const audio = new Audio(selectedMember.voice);

    audio.play();

};





document.getElementById("showInfo").onclick = ()=>{

    if(selectedMember){

        showPopup(selectedMember);

    }

};







document.getElementById("searchBtn").onclick = ()=>{

    searchMember();

};
function searchMember() {

    const keyword = searchInput.value.trim().toLowerCase();

    if (keyword === "") return;

    const cards = document.querySelectorAll(".member");

    let found = false;

    cards.forEach(card => {

        card.classList.remove("highlight");

        const name = card.querySelector("h3").innerText.toLowerCase();

        if (name.includes(keyword)) {

            found = true;

            card.classList.add("highlight");

            card.scrollIntoView({

                behavior: "smooth",

                block: "center",

                inline: "center"

            });

            expandParents(card);

        }

    });

    if (!found) {

        alert("Family member not found.");

    }

}



function expandParents(element) {

    let parent = element.parentElement;

    while (parent) {

        if (parent.classList && parent.classList.contains("children")) {

            parent.classList.add("active");

            const toggle = parent.previousElementSibling;

            if (toggle && toggle.classList.contains("toggle")) {

                toggle.innerHTML = "-";

            }

        }

        parent = parent.parentElement;

    }

}



document.getElementById("expandAll").onclick = () => {

    document.querySelectorAll(".children").forEach(c => {

        c.classList.add("active");

    });

    document.querySelectorAll(".toggle").forEach(t => {

        t.innerHTML = "-";

    });

};



document.getElementById("collapseAll").onclick = () => {

    document.querySelectorAll(".children").forEach(c => {

        c.classList.remove("active");

    });

    document.querySelectorAll(".toggle").forEach(t => {

        t.innerHTML = "+";

    });

};



document.getElementById("zoomIn").onclick = () => {

    currentScale += 0.1;

    wrapper.style.transform =

        `scale(${currentScale})`;

};



document.getElementById("zoomOut").onclick = () => {

    currentScale -= 0.1;

    if (currentScale < 0.3)

        currentScale = 0.3;

    wrapper.style.transform =

        `scale(${currentScale})`;

};



document.getElementById("resetZoom").onclick = () => {

    currentScale = 1;

    wrapper.style.transform =

        "scale(1)";

};



document.getElementById("fullscreen").onclick = () => {

    if (!document.fullscreenElement) {

        document.documentElement.requestFullscreen();

    }

    else {

        document.exitFullscreen();

    }

};



searchInput.addEventListener("keypress", function (e) {

    if (e.key === "Enter") {

        searchMember();

    }

});



document.addEventListener("keydown", function (e) {

    if (e.key === "Escape") {

        popup.classList.remove("show");

        contextMenu.style.display = "none";

    }

});



let isDragging = false;

let startX;

let startY;

let scrollLeft;

let scrollTop;



wrapper.addEventListener("mousedown", (e) => {

    isDragging = true;

    wrapper.style.cursor = "grabbing";



    startX = e.pageX - wrapper.offsetLeft;

    startY = e.pageY - wrapper.offsetTop;



    scrollLeft = wrapper.scrollLeft;

    scrollTop = wrapper.scrollTop;

});



wrapper.addEventListener("mouseleave", () => {

    isDragging = false;

    wrapper.style.cursor = "grab";

});



wrapper.addEventListener("mouseup", () => {

    isDragging = false;

    wrapper.style.cursor = "grab";

});



wrapper.addEventListener("mousemove", (e) => {

    if (!isDragging) return;

    e.preventDefault();



    const x = e.pageX - wrapper.offsetLeft;

    const y = e.pageY - wrapper.offsetTop;



    const walkX = (x - startX);

    const walkY = (y - startY);



    wrapper.scrollLeft = scrollLeft - walkX;

    wrapper.scrollTop = scrollTop - walkY;

});



document.getElementById("expandNode").onclick = () => {

    alert("Expand selected node feature can be added.");

};



document.getElementById("collapseNode").onclick = () => {

    alert("Collapse selected node feature can be added.");

};
/* ===========================
   EDIT MEMBER
=========================== */

function editMember(member){

    const newName = prompt(
        "Enter member name",
        member.name
    );

    if(newName == null) return;

    member.name = newName;

    const gender = prompt(
        "Gender",
        member.gender
    );

    if(gender != null){
        member.gender = gender;
    }

    const details = prompt(
        "Details",
        member.details || ""
    );

    if(details != null){
        member.details = details;
    }

    loadTree();

}


/*======================================
 ADD CHILD
=======================================*/

function addChild(member){

    if(!member.children){
        member.children = [];
    }

    let childName = prompt("Enter Child Name");

    if(childName == null || childName == ""){
        return;
    }

    let childGender = prompt("Gender (male/female)");

    if(childGender == null || childGender == ""){
        childGender = "male";
    }

    let child = {

        id: Date.now(),
        name: childName,
        gender: childGender,
        photo:"images/person.png",
        voice:"",
        details:"",
        children:[]

    };

    member.children.push(child);

    loadTree();

}


/*======================================
 ADD SPOUSE
=======================================*/

function addSpouse(member){

    if(member.spouse){

        alert("This member already has a spouse.");

        return;

    }

    let spouseName = prompt("Enter Spouse Name");

    if(spouseName==null || spouseName=="") return;

    let spouseGender = prompt("Gender (male/female)");

    if(spouseGender==null || spouseGender==""){

        spouseGender = "female";

    }

    member.spouse={

        id:Date.now(),

        name:spouseName,

        gender:spouseGender,

        photo:"images/person.png",

        voice:"",

        details:""

    };

    loadTree();

}
/*======================================
 DELETE MEMBER
=======================================*/

function deleteMember(target){

    if(!confirm("Delete " + target.name + " ?")){

        return;

    }

    function removeMember(person){

        if(!person.children) return;

        person.children = person.children.filter(child => {

            if(child.id === target.id){

                return false;

            }

            removeMember(child);

            return true;

        });

    }

    if(treeData.id === target.id){

        alert("Root member cannot be deleted.");

        return;

    }

    removeMember(treeData);

    loadTree();

}
window.onload = () => {

    wrapper.style.cursor = "grab";

    loadTree();

};