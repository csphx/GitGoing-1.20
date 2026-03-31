
/*
   https://gemini.google.com/app/7ba889b3f5cab418
*/


// Load todos from localStorage at startup

document.addEventListener( 'DOMContentLoaded' , function() 
{
    // Load the tasks
    var todos = JSON.parse( localStorage.getItem( 'todos' ) ) || [ ] ;
    todos.forEach( function( todo ) {
        var text = typeof todo === 'object' ? todo.text : todo ;
        var isDone = typeof todo === 'object' ? todo.done : false ;
        addItem( text, isDone ) ;
    } ) ;

    // Load and display the saved timestamp
    var savedTime = localStorage.getItem( 'lastSavedTime' ) ;
    if ( savedTime ) 
    {
        document.getElementById( 'last-updated' ).innerText = 'Last Saved: ' + savedTime ;
    }


    // Check for saved theme preference

    var savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') 
    {
        document.body.classList.add('dark-mode');

        document.getElementById('theme-toggle').innerText = '☀️ Light Mode';
    }

    updateCounter() ;

} ) ;


// Listener for the Add button

document.getElementById( 'add-todo' ).addEventListener( 'click' , function() 
{
    var input = document.getElementById( 'todo-input' ) ;
    var value = input.value ;

    if ( value ) 
    {
        addItem( value , false ) ;
        input.value = '' ;
        saveTodos() ;
        updateCounter() ; // Update count after adding
    }
} ) ;


// Listener for the Enter key on the input field

document.getElementById( 'todo-input' ).addEventListener( 'keydown' , function( event ) 
{
    if ( event.key === 'Enter' ) 
    {
        var value = this.value ;
        if ( value ) 
        {
            addItem( value , false ) ;
            this.value = '' ;
            saveTodos() ;
            updateCounter() ; // Update count after Enter key add
        }
    }
} ) ;


// Listener for the Clear All button

document.getElementById( 'clear-all' ).addEventListener( 'click' , function() 
{
    document.getElementById( 'todo-list' ).innerHTML = '' ;

    saveTodos() ; // This will now trigger the timestamp update

    updateCounter() ; 
} ) ;


function addItem( text, isDone ) 
{
    var list = document.getElementById( 'todo-list' ) ;
    var li   = document.createElement( 'li' ) ;
    var span = document.createElement( 'span' ) ;

    span.innerText = text ;
    if ( isDone ) li.classList.add( 'done' ) ;

    // Toggles 'done' status on single click
    span.addEventListener( 'click' , function() {
        li.classList.toggle( 'done' ) ;
        saveTodos() ;
    } ) ;

    // --- NEW: Inline Editing on Double Click ---
    span.addEventListener( 'dblclick', function() {
        var currentText = span.innerText;
        var editInput   = document.createElement( 'input' );
        
        editInput.type  = 'text';
        editInput.value = currentText;
        editInput.classList.add( 'edit-input' );

        // Replace span with input
        li.replaceChild( editInput, span );
        editInput.focus();

        // Save changes on Enter or Blur (clicking away)
        function finishEditing() {
            var newText = editInput.value.trim();
            if ( newText ) {
                span.innerText = newText;
                li.replaceChild( span, editInput );
                saveTodos();
            } else {
                // If empty, just revert to old text
                li.replaceChild( span, editInput );
            }
        }

        editInput.addEventListener( 'keydown', function( e ) {
            if ( e.key === 'Enter' ) finishEditing();
            if ( e.key === 'Escape' ) li.replaceChild( span, editInput ); // Cancel
        } );

        editInput.addEventListener( 'blur', finishEditing );
    } );

    var deleteBtn = document.createElement( 'button' ) ;
    deleteBtn.innerText = 'Delete' ;
    deleteBtn.classList.add( 'delete-btn' ) ;
    
    deleteBtn.addEventListener( 'click' , function() {
        li.remove() ;
        saveTodos() ;
        updateCounter() ;
    } ) ;

    li.appendChild( span ) ;
    li.appendChild( deleteBtn ) ;
    list.appendChild( li ) ;
}


function saveTodos() 
{
    var listItems = Array.from( document.getElementById( 'todo-list' ).children ) ;
    var todos = listItems.map( function( item ) 
    {
        var span = item.querySelector( 'span' ) ;
        return {
            text: span ? span.innerText : '',
            done: item.classList.contains( 'done' )
        } ;
    } ) ;

    localStorage.setItem( 'todos' , JSON.stringify( todos ) ) ;

    // --- Persistent Timestamp Logic ---
    var now = new Date() ;
    var timeString = now.toLocaleTimeString( [] , { hour: '2-digit', minute: '2-digit', second: '2-digit' } ) ;

    // Save the time string to localStorage
    localStorage.setItem( 'lastSavedTime', timeString ) ;

    document.getElementById( 'last-updated' ).innerText = 'Last Saved: ' + timeString ;
}


// The core function that actually changes the text on your screen

function filterTasks(filter) 
{
    var items = document.getElementById('todo-list').children;

    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var isDone = item.classList.contains('done');

        if (filter === 'all') {
            item.style.display = 'flex'; // Shows everything
        } else if (filter === 'active') {
            // If it's done, hide it; otherwise, show it
            item.style.display = isDone ? 'none' : 'flex';
        } else if (filter === 'completed') {
            // If it's done, show it; otherwise, hide it
            item.style.display = isDone ? 'flex' : 'none';
        }
    }

    updateCounter() ;  
}


function updateCounter() 
{
    var list = document.getElementById( 'todo-list' ) ;

    var allItems = Array.from( list.children ) ;


    // Count only the items that are currently visible (display is not 'none')

    var visibleCount = allItems.filter( function( item ) {
        return item.style.display !== 'none' ;
    } ).length ;

    document.getElementById( 'task-count' ).innerText = 'Visible Tasks: ' + visibleCount ;
}


function searchTasks() 
{
    var searchText = document.getElementById( 'todo-search' ).value.toLowerCase() ;

    var items = document.getElementById( 'todo-list' ).children ;

    for ( var i = 0 ; i < items.length ; i++ ) 
    {
        var item = items[ i ] ;

        var text = item.querySelector( 'span' ).innerText.toLowerCase() ;

        // If the text matches the search, show it; otherwise, hide it

        if ( text.includes( searchText ) ) 
        {
            item.style.display = 'flex' ;
        } 
        else 
        {
            item.style.display = 'none' ;
        }
    }
    
    // Recalculate the visible count as you type

    updateCounter() ;
}


function toggleDarkMode() 
{
    var body = document.body;

    body.classList.toggle('dark-mode');
    

    // Save the preference

    var isDark = body.classList.contains('dark-mode');

    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    

    // Update button text

    document.getElementById('theme-toggle').innerText = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}



