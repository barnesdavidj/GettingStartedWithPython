// Simple Kanban + List app using localStorage. No backend persistence.
(function(){
  const STORAGE_KEY = 'kanbanData_v1'

  function uid(){return Math.random().toString(36).slice(2,9)}

  // Default model
  const defaultModel = {
    columns: [
      {id: 'todo', title: 'To Do', tasks: []},
      {id: 'doing', title: 'Doing', tasks: []},
      {id: 'done', title: 'Done', tasks: []}
    ]
  }

  let model = load()

  // DOM refs
  const kanbanView = document.getElementById('kanbanView')
  const listView = document.getElementById('listView')
  const viewToggle = document.getElementById('viewToggle')
  const taskText = document.getElementById('taskText')
  const taskColumn = document.getElementById('taskColumn')
  const addTaskBtn = document.getElementById('addTaskBtn')
  const addColumnBtn = document.getElementById('addColumnBtn')
  const newColumnName = document.getElementById('newColumnName')

  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : defaultModel
    }catch(e){return defaultModel}
  }

  function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(model)) }

  function renderColumnSelect(){
    taskColumn.innerHTML = ''
    model.columns.forEach(c => {
      const op = document.createElement('option')
      op.value = c.id; op.textContent = c.title
      taskColumn.appendChild(op)
    })
  }

  function renderKanban(){
    kanbanView.innerHTML = ''
    model.columns.forEach(col => {
      const columnEl = document.createElement('div')
      columnEl.className = 'column'
      const title = document.createElement('h3')
      title.textContent = col.title
      columnEl.appendChild(title)

      const taskList = document.createElement('div')
      taskList.className = 'task-list'
      taskList.dataset.col = col.id
      taskList.addEventListener('dragover', ev=>ev.preventDefault())
      taskList.addEventListener('drop', onDrop)

      col.tasks.forEach(task => {
        const t = document.createElement('div')
        t.className = 'task'
        t.draggable = true
        t.dataset.taskId = task.id
        t.textContent = task.text
        t.addEventListener('dragstart', onDragStart)
        taskList.appendChild(t)
      })

      columnEl.appendChild(taskList)
      kanbanView.appendChild(columnEl)
    })
  }

  function renderList(){
    listView.innerHTML = ''
    model.columns.forEach(col => {
      const hdr = document.createElement('h3')
      hdr.textContent = col.title
      listView.appendChild(hdr)
      col.tasks.forEach(task => {
        const li = document.createElement('div')
        li.className = 'list-item'
        li.textContent = task.text
        const meta = document.createElement('div')
        meta.className = 'muted'
        meta.style.fontSize = '12px'
        meta.textContent = `Status: ${col.title}`
        li.appendChild(meta)
        listView.appendChild(li)
      })
    })
  }

  let draggedTaskId = null

  function onDragStart(e){
    draggedTaskId = e.target.dataset.taskId
    e.dataTransfer.setData('text/plain', draggedTaskId)
    requestAnimationFrame(()=> e.target.classList.add('dragging'))
  }

  function onDrop(e){
    e.preventDefault()
    const colId = e.currentTarget.dataset.col
    const taskId = e.dataTransfer.getData('text/plain')
    moveTaskToColumn(taskId, colId)
    draggedTaskId = null
    save(); renderAll()
  }

  function moveTaskToColumn(taskId, toColId){
    let taskObj = null
    // remove from wherever
    model.columns.forEach(c => {
      const idx = c.tasks.findIndex(t => t.id === taskId)
      if(idx >= 0){ taskObj = c.tasks.splice(idx,1)[0] }
    })
    if(!taskObj) return
    const toCol = model.columns.find(c=>c.id===toColId)
    if(!toCol) return
    toCol.tasks.push(taskObj)
  }

  function addTask(){
    const text = taskText.value.trim(); if(!text) return
    const colId = taskColumn.value || model.columns[0].id
    const col = model.columns.find(c=>c.id===colId)
    col.tasks.push({id: uid(), text, created: Date.now()})
    taskText.value = ''
    save(); renderAll()
  }

  function addColumn(){
    const name = newColumnName.value.trim() || 'New'
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g,'-') + '-' + uid()
    model.columns.push({id, title: name, tasks: []})
    newColumnName.value = ''
    save(); renderAll()
  }

  function renderAll(){
    renderColumnSelect(); renderKanban(); renderList()
  }

  addTaskBtn.addEventListener('click', addTask)
  addColumnBtn.addEventListener('click', addColumn)

  viewToggle.addEventListener('click', ()=>{
    const showingKanban = !kanbanView.classList.contains('hidden')
    if(showingKanban){
      kanbanView.classList.add('hidden'); listView.classList.remove('hidden')
      viewToggle.textContent = 'Switch to Kanban View'
    } else {
      kanbanView.classList.remove('hidden'); listView.classList.add('hidden')
      viewToggle.textContent = 'Switch to List View'
    }
  })

  // initial render
  renderAll()

  // expose quick helpers for dev console
  window._todo = {model, save, renderAll}

})();
