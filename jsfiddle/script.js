const students = [
  { name: 'Maya Chen', major: 'Computer Science', year: '2026', availability: 'Free this week', interests: ['Coding', 'Running'], image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=84' },
  { name: 'Ethan Brooks', major: 'Economics', year: '2027', availability: 'Weekday evenings', interests: ['Sports', 'Basketball'], image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=84' },
  { name: 'Priya Shah', major: 'Biology', year: '2026', availability: 'Flexible', interests: ['Coffee', 'Pre-med'], image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=84' },
  { name: 'Nora Patel', major: 'Psychology', year: '2028', availability: 'Weekends', interests: ['Coffee', 'Yoga'], image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=84' },
  { name: 'Sofia Ramos', major: 'Political Science', year: '2026', availability: 'This week', interests: ['Campus events', 'Coffee'], image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=700&q=84' },
  { name: 'Daniel Park', major: 'Computer Science', year: '2027', availability: 'This weekend', interests: ['Coding', 'Sports'], image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=84' }
]

const grid = document.querySelector('#student-grid')
const empty = document.querySelector('#empty')
const search = document.querySelector('#search')
const interestFilter = document.querySelector('#interest-filter')
const majorFilter = document.querySelector('#major-filter')
const yearFilter = document.querySelector('#year-filter')

function renderStudents() {
  const query = search.value.toLowerCase().trim()
  const interest = interestFilter.value
  const major = majorFilter.value
  const year = yearFilter.value
  const visible = students.filter(student => {
    const searchable = `${student.name} ${student.major} ${student.interests.join(' ')}`.toLowerCase()
    return searchable.includes(query) && (interest === 'all' || student.interests.includes(interest)) && (major === 'all' || student.major === major) && (year === 'all' || student.year === year)
  })

  grid.innerHTML = visible.map(student => `<article class="student-card"><img src="${student.image}" alt="Portrait of ${student.name}"><div class="student-body"><h2>${student.name}</h2><p>${student.major}<br>Class of ${student.year}</p><span class="availability">${student.availability}</span><div class="tags">${student.interests.map(interest => `<span class="tag">${interest}</span>`).join('')}</div></div></article>`).join('')
  empty.hidden = visible.length > 0
}

[search, interestFilter, majorFilter, yearFilter].forEach(control => control.addEventListener('input', renderStudents))
renderStudents()
