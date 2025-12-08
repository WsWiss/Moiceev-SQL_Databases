async function loadData(query = '') {
    const response = await fetch(`/filter?q=${encodeURIComponent(query)}`); // Запрос на сервер
    const data = await response.json();
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';

    data.forEach(p => {
        const row = `<tr>
            <td>${p._id}</td>
            <td>${p.name}</td>
            <td>${p.price}</td>
            <td>${p.type}</td>
            <td>${p.stock}</td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

loadData(); // Загрузка данных при запуске

document.getElementById('filter').addEventListener('input', e => {
    loadData(e.target.value);
});
