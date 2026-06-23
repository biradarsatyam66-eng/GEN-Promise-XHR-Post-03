const cl = console.log;

const Base_URL = `https://jsonplaceholder.typicode.com`

const Post_URL = `${Base_URL}/posts`


const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const postContainer = document.getElementById('postContainer');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const spinner = document.getElementById('spinner');


function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


function MakeApiCall(method,api_url,body=null){
    spinner.classList.remove('d-none');
    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()

        xhr.open(method,api_url)

        xhr.send(body ? JSON.stringify(body): null)

        xhr.onload = function(){
            if(xhr.status>=200 && xhr.status<=299){
                let res = JSON.parse(xhr.response)
                resolve(res)
            }else{
                reject(xhr)
            }
        }
        xhr.onerror = function(){
            reject(xhr)
        }
    })
}

function CreatePostCard(arr){
    let result =''
    arr.forEach(p => {
        result += `
        <div class="col-md-4 mb-2" id='${p.id}'>
                    <div class="card h-100">
                        <div class="card-header">
                            <h3>${p.title}</h3>
                        </div>

                        <div class="card-body">
                            <p>${p.body}</p>
                        </div>

                        <div class="card-footer d-flex justify-content-between">
                            <button onclick='onEdit(${p.id})' class="btn btn-primary">Edit</button>
                            <button onclick='onRemove(${p.id})' class="btn btn-danger">Delete</button>
                        </div>
                    </div>
        </div>
        `
    });
    postContainer.innerHTML = result;
}


function fetchPost(){
    MakeApiCall('GET',Post_URL,null)
    .then(res=>{
        CreatePostCard(res)
    })
    .catch(err=>{
        snackbar('error','error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
fetchPost();


function onPostAdd(eve){
    eve.preventDefault();

    let NEW_POST ={
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    // cl(NEW_POST);

    MakeApiCall('POST',Post_URL,NEW_POST)
    .then(res=>{
        NEW_POST.id = res.id;
        SinglePostCreate(NEW_POST)

        snackbar('NEW POST ADD SUCCESSFULLY!!!','success')
    })
    .catch(err=>{
        snackbar('error','error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}

function SinglePostCreate(obj){
    let col = document.createElement('div')
    col.className = "col-md-4 mb-2"
    col.id = obj.id
    col.innerHTML = `
    <div class="card h-100">
        <div class="card-header">
            <h3>${obj.title}</h3>
        </div>

        <div class="card-body">
            <p>${obj.body}</p>
        </div>

        <div class="card-footer d-flex justify-content-between">
            <button onclick='onEdit(${obj.id})' class="btn btn-primary">Edit</button>
            <button onclick='onRemove(${obj.id})' class="btn btn-danger">Delete</button>
        </div>
    </div>
    `
    postContainer.prepend(col);
    postForm.reset();
};


function onEdit(id){
    let EDIT_ID = id;
    localStorage.setItem('EDIT_ID',EDIT_ID);

    let EDIT_URL = `${Base_URL}/posts/${EDIT_ID}`

    MakeApiCall('GET',EDIT_URL,null)
    .then(res=>{
        titleControl.value = res.title;
        bodyControl.value = res.body;
        userIdControl.value = res.userId;

        postForm.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
    })
    .catch(err=>{
        snackbar('error','error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}


function onPostUpdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID');

    let UPDATE_URL = `${Base_URL}/posts/${UPDATE_ID}`

    let UPDATE_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value,
        id: UPDATE_ID
    }

    MakeApiCall('PATCH',UPDATE_URL,UPDATE_OBJ)
    .then(res=>{
        let col= document.getElementById(UPDATE_ID)
        col.querySelector('.card-header h3').innerHTML = UPDATE_OBJ.title
        col.querySelector('.card-body p').innerHTML = UPDATE_OBJ.body

        snackbar('POST UPDATED SUCCESSFULLY!!!','success')

        postForm.reset();
        addBtn.classList.remove('d-none');
        updateBtn.classList.add('d-none');
    })
    .catch(err=>{
        snackbar('error','error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}

function onRemove(id){
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed){
    let DELETE_ID = id;

    let DELETE_URL = `${Base_URL}/posts/${DELETE_ID}`

    MakeApiCall('DELETE',DELETE_URL,null)
    .then(res=>{
        document.getElementById(DELETE_ID).remove();

        snackbar('POST DELETED SUCCESSFULLY!!!','success')
    })
    .catch(err=>{
        snackbar('error','error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })

  }
});
}





postForm.addEventListener('submit', onPostAdd);
updateBtn.addEventListener('click', onPostUpdate);