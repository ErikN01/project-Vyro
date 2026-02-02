import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Admin.css';
import WaitlistAdmin from './WaitlistAdmin';

interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  pointsCost: number;
  imageUrl?: string;
  stock: number;
  isActive: boolean;
}

interface Challenge {
  _id: string;
  title: string;
  description: string;
  exerciseType: string;
  targetDistance?: number;
  targetDuration?: number;
  targetReps?: number;
  reward: any;
  difficulty: string;
  isActive: boolean;
}

interface User {
  id: string;
  email: string;
  name: string;
  points: number;
  role: string;
  isBanned?: boolean;
  isSuspended?: boolean;
  suspendedUntil?: string;
  banReason?: string;
  completedChallenges: number;
  createdAt: string;
}

interface Stats {
  totalUsers: number;
  totalProducts: number;
  totalChallenges: number;
  activeChallenges: number;
}

const Admin = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'products' | 'challenges' | 'users' | 'stats' | 'waitlist'>('stats');
  const [products, setProducts] = useState<Product[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [rewardPoints, setRewardPoints] = useState(0);
  const [rewardUserId, setRewardUserId] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [showChallengeModal, setShowChallengeModal] = useState(false);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (activeTab === 'products') fetchProducts();
    if (activeTab === 'challenges') fetchChallenges();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'stats') fetchStats();
  }, [activeTab]);

  const checkAdminAccess = async () => {
    try {
      await fetchStats();
    } catch (error: any) {
      if (error.response?.status === 403) {
        setMessage('Access denied. Admin privileges required.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setStatsError(null);
    try {
      const response = await axios.get('/api/admin/stats');
      setStats(response.data);
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      const status = error.response?.status;
      const msg = error.response?.data?.message;
      if (status === 403) setStatsError('Access denied. You need admin privileges.');
      else if (status === 401) setStatsError('Please log in again.');
      else if (!error.response) setStatsError('Backend not reachable. Is it running on the correct port?');
      else setStatsError(msg || 'Could not load statistics.');
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/admin/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchChallenges = async () => {
    try {
      const response = await axios.get('/api/admin/challenges');
      setChallenges(response.data);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      await axios.delete(`/api/admin/products/${id}`);
      setMessage('Product deleted successfully');
      fetchProducts();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const deleteChallenge = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this challenge?')) return;
    
    try {
      await axios.delete(`/api/admin/challenges/${id}`);
      setMessage('Challenge deleted successfully');
      fetchChallenges();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to delete challenge');
    }
  };

  const updateUserRole = async (userId: string, role: string) => {
    if (!window.confirm(`Are you sure you want to make this user an ${role}?`)) return;
    
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role });
      setMessage('User role updated successfully');
      fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to update user role');
    }
  };

  const banUser = async (userId: string) => {
    const reason = window.prompt('Enter ban reason (optional):');
    if (reason === null) return;
    
    try {
      await axios.post(`/api/admin/users/${userId}/ban`, { reason: reason || undefined });
      setMessage('User banned successfully');
      fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to ban user');
    }
  };

  const unbanUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to unban this user?')) return;
    
    try {
      await axios.post(`/api/admin/users/${userId}/unban`);
      setMessage('User unbanned successfully');
      fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to unban user');
    }
  };

  const suspendUser = async (userId: string) => {
    const days = window.prompt('Enter suspension days (0 for indefinite):');
    if (days === null) return;
    
    try {
      await axios.post(`/api/admin/users/${userId}/suspend`, { days: parseInt(days) || 0 });
      setMessage('User suspended successfully');
      fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to suspend user');
    }
  };

  const unsuspendUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to unsuspend this user?')) return;
    
    try {
      await axios.post(`/api/admin/users/${userId}/unsuspend`);
      setMessage('User unsuspended successfully');
      fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to unsuspend user');
    }
  };

  const openRewardModal = (userId: string) => {
    setRewardUserId(userId);
    setRewardPoints(0);
    setShowRewardModal(true);
  };

  const giveReward = async () => {
    if (rewardPoints <= 0) {
      setMessage('Please enter a valid number of points');
      return;
    }
    
    try {
      await axios.post(`/api/admin/users/${rewardUserId}/reward`, { points: rewardPoints });
      setMessage(`Successfully gave ${rewardPoints} points to user`);
      setShowRewardModal(false);
      fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to give reward');
    }
  };

  const updateUser = async (userId: string, updates: { name?: string; email?: string; points?: number }) => {
    try {
      await axios.put(`/api/admin/users/${userId}`, updates);
      setMessage('User updated successfully');
      setEditingUser(null);
      fetchUsers();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to update user');
    }
  };

  if (loading) {
    return <div className="loading">Loading admin panel...</div>;
  }

  if (message && message.includes('Access denied')) {
    return (
      <div className="admin-page">
        <div className="access-denied">
          <h1>Access Denied</h1>
          <p>You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Admin Panel</h1>
        {message && (
          <div className={`admin-message ${message.includes('success') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="admin-tabs">
        <button
          className={activeTab === 'stats' ? 'active' : ''}
          onClick={() => setActiveTab('stats')}
        >
          Statistics
        </button>
        <button
          className={activeTab === 'products' ? 'active' : ''}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button
          className={activeTab === 'challenges' ? 'active' : ''}
          onClick={() => setActiveTab('challenges')}
        >
          Challenges
        </button>
        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={activeTab === 'waitlist' ? 'active' : ''}
          onClick={() => setActiveTab('waitlist')}
        >
          Waitlist
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'stats' && (
          <>
            {stats ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Users</h3>
                  <p className="stat-value">{stats.totalUsers}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Products</h3>
                  <p className="stat-value">{stats.totalProducts}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Challenges</h3>
                  <p className="stat-value">{stats.totalChallenges}</p>
                </div>
                <div className="stat-card">
                  <h3>Active Challenges</h3>
                  <p className="stat-value">{stats.activeChallenges}</p>
                </div>
              </div>
            ) : statsError ? (
              <div className="admin-empty-state">
                <p>{statsError}</p>
                <p className="admin-empty-hint">Start the backend (e.g. <code>dotnet run</code> in the backend folder) and ensure you’re logged in as admin.</p>
                <button type="button" className="btn-retry" onClick={fetchStats}>Retry</button>
              </div>
            ) : (
              <div className="admin-empty-state">
                <p>Loading statistics…</p>
                <p className="admin-empty-hint">If this doesn’t update, check that the backend is running and you’re logged in as admin.</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'products' && (
          <div className="admin-list">
            <div className="list-header">
              <h2>Products ({products.length})</h2>
              <button className="btn-add" onClick={() => setShowProductModal(true)}>+ Add Product</button>
            </div>
            {products.length === 0 ? (
              <div className="admin-empty-state">
                <p>No products yet.</p>
                <p className="admin-empty-hint">Click “+ Add Product” to create one.</p>
              </div>
            ) : (
            <div className="items-grid">
              {products.map((product) => (
                <div key={product._id} className="admin-item-card">
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="item-details">
                    <span>Category: {product.category}</span>
                    <span>Cost: {product.pointsCost} pts</span>
                    <span>Stock: {product.stock === -1 ? 'Unlimited' : product.stock}</span>
                    <span>Status: {product.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <div className="item-actions">
                    <button className="btn-edit">Edit</button>
                    <button className="btn-delete" onClick={() => deleteProduct(product._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {activeTab === 'challenges' && (
          <div className="admin-list">
            <div className="list-header">
              <h2>Challenges ({challenges.length})</h2>
              <button className="btn-add" onClick={() => setShowChallengeModal(true)}>+ Add Challenge</button>
            </div>
            {challenges.length === 0 ? (
              <div className="admin-empty-state">
                <p>No challenges yet.</p>
                <p className="admin-empty-hint">Click “+ Add Challenge” to create one.</p>
              </div>
            ) : (
            <div className="items-grid">
              {challenges.map((challenge) => (
                <div key={challenge._id} className="admin-item-card">
                  <h3>{challenge.title}</h3>
                  <p>{challenge.description}</p>
                  <div className="item-details">
                    <span>Type: {challenge.exerciseType}</span>
                    <span>Difficulty: {challenge.difficulty}</span>
                    <span>Status: {challenge.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <div className="item-actions">
                    <button className="btn-edit">Edit</button>
                    <button className="btn-delete" onClick={() => deleteChallenge(challenge._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="admin-list">
            <div className="list-header">
              <h2>Users ({users.length})</h2>
            </div>
            {users.length === 0 ? (
              <div className="admin-empty-state">
                <p>No users in the system yet.</p>
                <p className="admin-empty-hint">Users will appear here after they register.</p>
              </div>
            ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Points</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Completed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.points}</td>
                    <td>{user.role}</td>
                    <td>
                      {user.isBanned ? (
                        <span className="status-banned">Banned</span>
                      ) : user.isSuspended ? (
                        <span className="status-suspended">Suspended</span>
                      ) : (
                        <span className="status-active">Active</span>
                      )}
                    </td>
                    <td>{user.completedChallenges}</td>
                    <td>
                      <div className="user-actions">
                        <button 
                          className="btn-edit"
                          onClick={() => setEditingUser(user)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn-reward"
                          onClick={() => openRewardModal(user.id)}
                        >
                          Reward
                        </button>
                        {user.role !== 'admin' && (
                          <>
                            {user.isBanned ? (
                              <button 
                                className="btn-unban"
                                onClick={() => unbanUser(user.id)}
                              >
                                Unban
                              </button>
                            ) : (
                              <button 
                                className="btn-ban"
                                onClick={() => banUser(user.id)}
                              >
                                Ban
                              </button>
                            )}
                            {user.isSuspended ? (
                              <button 
                                className="btn-unsuspend"
                                onClick={() => unsuspendUser(user.id)}
                              >
                                Unsuspend
                              </button>
                            ) : (
                              <button 
                                className="btn-suspend"
                                onClick={() => suspendUser(user.id)}
                              >
                                Suspend
                              </button>
                            )}
                            <button 
                              className="btn-make-admin"
                              onClick={() => updateUserRole(user.id, 'admin')}
                            >
                              Make Admin
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
            
            {/* Edit User Modal */}
            {editingUser && (
              <div className="modal-overlay" onClick={() => setEditingUser(null)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h2>Edit User</h2>
                  <EditUserForm 
                    user={editingUser} 
                    onSave={(updates) => updateUser(editingUser.id, updates)}
                    onCancel={() => setEditingUser(null)}
                  />
                </div>
              </div>
            )}

            {/* Reward Modal */}
            {showRewardModal && (
              <div className="modal-overlay" onClick={() => setShowRewardModal(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h2>Give Reward</h2>
                  <div className="modal-form">
                    <label>
                      Points to give:
                      <input
                        type="number"
                        value={rewardPoints}
                        onChange={(e) => setRewardPoints(parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </label>
                    <div className="modal-actions">
                      <button className="btn-save" onClick={giveReward}>Give Reward</button>
                      <button className="btn-cancel" onClick={() => setShowRewardModal(false)}>Cancel</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'waitlist' && (
          <div className="admin-list">
            <WaitlistAdmin />
          </div>
        )}
      </div>

      {/* Add Product Modal - Outside tabs, always available */}
      {showProductModal && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <AddProductForm
              onSave={async (productData) => {
                try {
                  await axios.post('/api/admin/products', productData);
                  setMessage('Product created successfully');
                  setShowProductModal(false);
                  fetchProducts();
                } catch (error: any) {
                  setMessage(error.response?.data?.message || 'Failed to create product');
                }
              }}
              onCancel={() => setShowProductModal(false)}
            />
          </div>
        </div>
      )}

      {/* Add Challenge Modal - Outside tabs, always available */}
      {showChallengeModal && (
        <div className="modal-overlay" onClick={() => setShowChallengeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <AddChallengeForm
              onSave={async (challengeData) => {
                try {
                  await axios.post('/api/admin/challenges', challengeData);
                  setMessage('Challenge created successfully');
                  setShowChallengeModal(false);
                  fetchChallenges();
                } catch (error: any) {
                  setMessage(error.response?.data?.message || 'Failed to create challenge');
                }
              }}
              onCancel={() => setShowChallengeModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Edit User Form Component
const EditUserForm = ({ user, onSave, onCancel }: { user: User; onSave: (updates: any) => void; onCancel: () => void }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [points, setPoints] = useState(user.points);

  const handleSave = () => {
    onSave({ name, email, points });
  };

  return (
    <div className="modal-form">
      <h2>Edit User</h2>
      <label>
        Name:
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Email:
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        Points:
        <input
          type="number"
          value={points}
          onChange={(e) => setPoints(parseInt(e.target.value) || 0)}
          min="0"
        />
      </label>
      <div className="modal-actions">
        <button className="btn-save" onClick={handleSave}>Save</button>
        <button className="btn-cancel" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
};

// Add Product Form Component
const AddProductForm = ({ onSave, onCancel }: { onSave: (product: any) => void; onCancel: () => void }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('giftcard');
  const [pointsCost, setPointsCost] = useState(0);
  const [imageUrl, setImageUrl] = useState('');
  const [stock, setStock] = useState(-1);
  const [isActive, setIsActive] = useState(true);

  const handleSave = () => {
    if (!name || !description || pointsCost <= 0) {
      alert('Please fill in all required fields');
      return;
    }
    onSave({ name, description, category, pointsCost, imageUrl: imageUrl || undefined, stock, isActive });
  };

  return (
    <div className="modal-form">
      <h2>Add Product</h2>
      <label>
        Name: *
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </label>
      <label>
        Description: *
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={3}
        />
      </label>
      <label>
        Category: *
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="giftcard">Gift Card</option>
          <option value="merchandise">Merchandise</option>
          <option value="equipment">Equipment</option>
          <option value="general">General</option>
        </select>
      </label>
      <label>
        Points Cost: *
        <input
          type="number"
          value={pointsCost}
          onChange={(e) => setPointsCost(parseInt(e.target.value) || 0)}
          min="1"
          required
        />
      </label>
      <label>
        Image URL (optional):
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </label>
      <label>
        Stock (-1 for unlimited):
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(parseInt(e.target.value) || -1)}
          min="-1"
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        Active (visible to users)
      </label>
      <div className="modal-actions">
        <button className="btn-save" onClick={handleSave}>Create Product</button>
        <button className="btn-cancel" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
};

// Add Challenge Form Component
const AddChallengeForm = ({ onSave, onCancel }: { onSave: (challenge: any) => void; onCancel: () => void }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [exerciseType, setExerciseType] = useState('running');
  const [targetDistance, setTargetDistance] = useState<number | undefined>(undefined);
  const [targetDuration, setTargetDuration] = useState<number | undefined>(undefined);
  const [targetReps, setTargetReps] = useState<number | undefined>(undefined);
  const [difficulty, setDifficulty] = useState('medium');
  const [rewardType, setRewardType] = useState('points');
  const [rewardValue, setRewardValue] = useState('');
  const [rewardDescription, setRewardDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const handleSave = () => {
    if (!title || !description || !rewardDescription) {
      alert('Please fill in all required fields');
      return;
    }
    if (!targetDistance && !targetDuration && !targetReps) {
      alert('Please set at least one target (distance, duration, or reps)');
      return;
    }

    const reward = {
      type: rewardType,
      value: rewardType === 'points' ? parseInt(rewardValue) : rewardValue,
      description: rewardDescription
    };

    onSave({
      title,
      description,
      exerciseType,
      targetDistance: targetDistance || undefined,
      targetDuration: targetDuration || undefined,
      targetReps: targetReps || undefined,
      difficulty,
      reward,
      isActive
    });
  };

  return (
    <div className="modal-form">
      <h2>Add Challenge</h2>
      <label>
        Title: *
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>
      <label>
        Description: *
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={3}
        />
      </label>
      <label>
        Exercise Type: *
        <select value={exerciseType} onChange={(e) => setExerciseType(e.target.value)}>
          <option value="running">Running</option>
          <option value="cycling">Cycling</option>
          <option value="swimming">Swimming</option>
          <option value="strength">Strength</option>
          <option value="cardio">Cardio</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label>
        Difficulty: *
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <label>
          Target Distance (km):
          <input
            type="number"
            value={targetDistance || ''}
            onChange={(e) => setTargetDistance(e.target.value ? parseFloat(e.target.value) : undefined)}
            min="0"
            step="0.1"
          />
        </label>
        <label>
          Target Duration (min):
          <input
            type="number"
            value={targetDuration || ''}
            onChange={(e) => setTargetDuration(e.target.value ? parseInt(e.target.value) : undefined)}
            min="0"
          />
        </label>
        <label>
          Target Reps:
          <input
            type="number"
            value={targetReps || ''}
            onChange={(e) => setTargetReps(e.target.value ? parseInt(e.target.value) : undefined)}
            min="0"
          />
        </label>
      </div>
      <label>
        Reward Type: *
        <select value={rewardType} onChange={(e) => setRewardType(e.target.value)}>
          <option value="points">Points</option>
          <option value="giftcard">Gift Card</option>
          <option value="badge">Badge</option>
          <option value="discount">Discount</option>
        </select>
      </label>
      <label>
        Reward Value: *
        <input
          type={rewardType === 'points' ? 'number' : 'text'}
          value={rewardValue}
          onChange={(e) => setRewardValue(e.target.value)}
          placeholder={rewardType === 'points' ? 'e.g., 100' : 'e.g., $20'}
          required
        />
      </label>
      <label>
        Reward Description: *
        <input
          type="text"
          value={rewardDescription}
          onChange={(e) => setRewardDescription(e.target.value)}
          placeholder="e.g., 100 points or $20 Gift Card"
          required
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        Active (visible to users)
      </label>
      <div className="modal-actions">
        <button className="btn-save" onClick={handleSave}>Create Challenge</button>
        <button className="btn-cancel" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
};

export default Admin;
