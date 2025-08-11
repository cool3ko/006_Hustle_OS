import React, { useEffect, useState } from 'react';
import './UserList.css';

function UsersList() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8000/api/users/')
      .then(res => res.json())
      .then(data => {
        console.log('API Response:', data);
        setUsers(data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="user-list">
      <h2>Users:</h2>
      <ul>
        {users.map(user => (
          <li key={user.id}>{user.name} {user.surname} : {user.email}</li>
        ))}
      </ul>
    </div>
  );
}

export default UsersList;
