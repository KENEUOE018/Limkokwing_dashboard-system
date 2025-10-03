{isRegistering ? (
  <div className="login-container">

    <h2>Register</h2>
    <form onSubmit={handleRegister}>
      <input type="text" placeholder="Username" value={regUsername} onChange={e => setRegUsername(e.target.value)} /><br /><br />
      <input type="password" placeholder="Password" value={regPassword} onChange={e => setRegPassword(e.target.value)} /><br /><br />
      <select value={regRole} onChange={e => setRegRole(e.target.value)}>
        <option value="">Select Role</option>
        <option value="student">Student</option>
        <option value="lecturer">Lecturer</option>
        <option value="prl">Principal Lecturer</option>
        <option value="pl">Program Leader</option>
      </select><br /><br />
      <button type="submit">Register</button>
    </form>
    {regError && <p style={{ color: 'red' }}>{regError}</p>}
    <p>Already have an account? <button onClick={() => setIsRegistering(false)}>Login</button></p>
  </div>
) : (
  <div className="container mt-5">
    <h2>Login</h2>
    <form onSubmit={handleLogin}>
      <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} /><br /><br />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} /><br /><br />
      <button type="submit">Login</button>
    </form>
    {error && <p style={{ color: 'red' }}>{error}</p>}
    <p>Don't have an account? <button onClick={() => setIsRegistering(true)}>Register</button></p>
  </div>
)}
