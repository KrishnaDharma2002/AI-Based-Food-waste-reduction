import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ActivityLog,
  AppPage,
  ContactInquiry,
  DonationRequest,
  FoodCategory,
  FoodListing,
  QuantityUnit,
  RequestStatus,
  User,
  UserRole,
} from '../types';
import {
  SEED_ACTIVITIES,
  SEED_FOOD_LISTINGS,
  SEED_REQUESTS,
  SEED_USERS,
} from '../data/seedData';

const STORAGE_KEYS = {
  USERS: 'ag_sih26234_users_v1',
  FOODS: 'ag_sih26234_foods_v1',
  REQUESTS: 'ag_sih26234_requests_v1',
  ACTIVITIES: 'ag_sih26234_activities_v1',
  CURRENT_USER: 'ag_sih26234_session_v1',
  INQUIRIES: 'ag_sih26234_inquiries_v1',
};

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface NewFoodPayload {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  unit: QuantityUnit;
  preparedAt: string;
  expiresAt: string;
  pickupLocation: string;
  description: string;
}

interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  organizationName: string;
  address: string;
  password: string;
  role: UserRole;
}

interface AppContextValue {
  currentPage: AppPage;
  navigate: (page: AppPage) => void;
  currentUser: User | null;
  users: User[];
  foodListings: FoodListing[];
  requests: DonationRequest[];
  activities: ActivityLog[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;

  // Auth
  login: (
    email: string,
    password: string,
    role: UserRole
  ) => { ok: boolean; error?: string };
  demoLogin: (role: UserRole) => void;
  register: (payload: RegisterPayload) => { ok: boolean; error?: string };
  logout: () => void;

  // Admin User Management
  updateUserStatus: (userId: string, status: 'Approved' | 'Rejected') => void;
  deleteUser: (userId: string) => void;

  // Food Management
  addFoodListing: (payload: NewFoodPayload) => FoodListing;
  updateFoodListing: (
    foodId: string,
    updates: Partial<NewFoodPayload>
  ) => void;
  deleteFoodListing: (foodId: string) => void;

  // Request Management
  createFoodRequest: (
    foodId: string,
    requestedQuantity: number,
    pickupNote: string
  ) => { ok: boolean; error?: string };
  updateRequestStatus: (requestId: string, newStatus: RequestStatus) => void;

  // Contact & Reset
  submitContactInquiry: (
    inquiry: Omit<ContactInquiry, 'id' | 'submittedAt'>
  ) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getDefaultDashboardForRole(role: UserRole): AppPage {
  switch (role) {
    case 'ADMIN':
      return 'admin-dashboard';
    case 'DONOR':
      return 'donor-dashboard';
    case 'NGO':
      return 'ngo-dashboard';
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [users, setUsers] = useState<User[]>(() =>
    loadStorage(STORAGE_KEYS.USERS, SEED_USERS)
  );
  const [foodListings, setFoodListings] = useState<FoodListing[]>(() =>
    loadStorage(STORAGE_KEYS.FOODS, SEED_FOOD_LISTINGS)
  );
  const [requests, setRequests] = useState<DonationRequest[]>(() =>
    loadStorage(STORAGE_KEYS.REQUESTS, SEED_REQUESTS)
  );
  const [activities, setActivities] = useState<ActivityLog[]>(() =>
    loadStorage(STORAGE_KEYS.ACTIVITIES, SEED_ACTIVITIES)
  );
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() =>
    loadStorage(STORAGE_KEYS.INQUIRIES, [])
  );
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedId = loadStorage<string | null>(STORAGE_KEYS.CURRENT_USER, null);
    if (!savedId) return null;
    const allUsers = loadStorage<User[]>(STORAGE_KEYS.USERS, SEED_USERS);
    return allUsers.find((u) => u.id === savedId) ?? null;
  });

  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    const savedId = loadStorage<string | null>(STORAGE_KEYS.CURRENT_USER, null);
    if (!savedId) return 'home';
    const allUsers = loadStorage<User[]>(STORAGE_KEYS.USERS, SEED_USERS);
    const matched = allUsers.find((u) => u.id === savedId);
    return matched ? getDefaultDashboardForRole(matched.role) : 'home';
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FOODS, JSON.stringify(foodListings));
  }, [foodListings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(inquiries));
  }, [inquiries]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(
        STORAGE_KEYS.CURRENT_USER,
        JSON.stringify(currentUser.id)
      );
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }, [currentUser]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const pushActivity = useCallback(
    (actorName: string, actorRole: UserRole, action: string, target: string) => {
      const entry: ActivityLog = {
        id: `act-${Date.now()}`,
        actorName,
        actorRole,
        action,
        target,
        timestamp: new Date().toISOString(),
      };
      setActivities((prev) => [entry, ...prev].slice(0, 30));
    },
    []
  );

  const navigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const login = useCallback(
    (email: string, password: string, role: UserRole) => {
      const normalizedEmail = email.trim().toLowerCase();
      const user = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.role === role
      );
      if (!user) {
        return {
          ok: false,
          error: `No ${role} account found with email ${email}.`,
        };
      }
      if (user.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      if (user.status === 'Rejected') {
        return {
          ok: false,
          error: 'This account has been suspended or rejected by an administrator.',
        };
      }
      if (user.status === 'Pending') {
        return {
          ok: false,
          error:
            'Your account is awaiting administrator verification. Use a Demo Account or approve it via the Admin panel.',
        };
      }
      setCurrentUser(user);
      setCurrentPage(getDefaultDashboardForRole(user.role));
      showToast(`Signed in as ${user.fullName} (${user.role})`);
      return { ok: true };
    },
    [users, showToast]
  );

  const demoLogin = useCallback(
    (role: UserRole) => {
      const demo = users.find(
        (u) => u.role === role && u.status === 'Approved'
      );
      if (!demo) {
        showToast(`No approved demo account found for ${role}`, 'error');
        return;
      }
      setCurrentUser(demo);
      setCurrentPage(getDefaultDashboardForRole(demo.role));
      showToast(`Demo session started for ${demo.fullName}`);
    },
    [users, showToast]
  );

  const register = useCallback(
    (payload: RegisterPayload) => {
      const normalizedEmail = payload.email.trim().toLowerCase();
      const exists = users.some(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (exists) {
        return {
          ok: false,
          error: 'An account with this email address already exists.',
        };
      }

      const newUser: User = {
        id: `usr-${Date.now()}`,
        fullName: payload.fullName.trim(),
        email: normalizedEmail,
        phone: payload.phone.trim(),
        organizationName: payload.organizationName.trim(),
        address: payload.address.trim(),
        password: payload.password,
        role: payload.role,
        status: 'Approved',
        createdAt: new Date().toISOString(),
      };

      setUsers((prev) => [newUser, ...prev]);
      setCurrentUser(newUser);
      pushActivity(
        newUser.fullName,
        newUser.role,
        `Registered new ${newUser.role} account`,
        newUser.organizationName
      );
      setCurrentPage(getDefaultDashboardForRole(newUser.role));
      showToast(`Welcome, ${newUser.fullName}! Account created and signed in.`);
      return { ok: true };
    },
    [users, pushActivity, showToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setCurrentPage('home');
    showToast('Signed out cleanly.', 'info');
  }, [showToast]);

  const updateUserStatus = useCallback(
    (userId: string, status: 'Approved' | 'Rejected') => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status } : u))
      );
      const target = users.find((u) => u.id === userId);
      if (target && currentUser) {
        pushActivity(
          currentUser.fullName,
          currentUser.role,
          `${status} user account`,
          `${target.fullName} (${target.organizationName})`
        );
      }
      showToast(`Account status updated to ${status}`);
    },
    [users, currentUser, pushActivity, showToast]
  );

  const deleteUser = useCallback(
    (userId: string) => {
      if (currentUser?.id === userId) {
        showToast('You cannot remove your currently active session.', 'error');
        return;
      }
      const target = users.find((u) => u.id === userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      if (target && currentUser) {
        pushActivity(
          currentUser.fullName,
          currentUser.role,
          'Removed user account',
          target.organizationName
        );
      }
      showToast('User removed from registry.', 'info');
    },
    [currentUser, users, pushActivity, showToast]
  );

  const addFoodListing = useCallback(
    (payload: NewFoodPayload): FoodListing => {
      const actor = currentUser ?? users.find((u) => u.role === 'DONOR')!;
      const newListing: FoodListing = {
        id: `food-${Date.now().toString().slice(-5)}`,
        foodName: payload.foodName.trim(),
        category: payload.category,
        quantity: Number(payload.quantity),
        unit: payload.unit,
        preparedAt: payload.preparedAt,
        expiresAt: payload.expiresAt,
        pickupLocation: payload.pickupLocation.trim(),
        description: payload.description.trim(),
        donorId: actor.id,
        donorName: actor.fullName,
        organizationName: actor.organizationName,
        status: 'Available',
        createdAt: new Date().toISOString(),
      };
      setFoodListings((prev) => [newListing, ...prev]);
      pushActivity(
        actor.fullName,
        actor.role,
        `Listed ${newListing.quantity} ${newListing.unit} of ${newListing.foodName}`,
        newListing.pickupLocation
      );
      showToast('Surplus food listing published to Available Food.');
      return newListing;
    },
    [currentUser, users, pushActivity, showToast]
  );

  const updateFoodListing = useCallback(
    (foodId: string, updates: Partial<NewFoodPayload>) => {
      setFoodListings((prev) =>
        prev.map((item) =>
          item.id === foodId
            ? {
                ...item,
                ...updates,
                quantity:
                  updates.quantity !== undefined
                    ? Number(updates.quantity)
                    : item.quantity,
              }
            : item
        )
      );
      if (currentUser) {
        pushActivity(
          currentUser.fullName,
          currentUser.role,
          'Updated surplus food listing',
          updates.foodName || foodId
        );
      }
      showToast('Food listing updated.');
    },
    [currentUser, pushActivity, showToast]
  );

  const deleteFoodListing = useCallback(
    (foodId: string) => {
      const target = foodListings.find((f) => f.id === foodId);
      setFoodListings((prev) => prev.filter((f) => f.id !== foodId));
      setRequests((prev) => prev.filter((r) => r.foodId !== foodId));
      if (target && currentUser) {
        pushActivity(
          currentUser.fullName,
          currentUser.role,
          'Deleted surplus food listing',
          target.foodName
        );
      }
      showToast('Food listing removed.', 'info');
    },
    [foodListings, currentUser, pushActivity, showToast]
  );

  const createFoodRequest = useCallback(
    (foodId: string, requestedQuantity: number, pickupNote: string) => {
      const food = foodListings.find((f) => f.id === foodId);
      if (!food) {
        return { ok: false, error: 'Food listing no longer exists.' };
      }
      if (requestedQuantity <= 0 || requestedQuantity > food.quantity) {
        return {
          ok: false,
          error: `Requested quantity must be between 1 and ${food.quantity} ${food.unit}.`,
        };
      }
      const actor = currentUser ?? users.find((u) => u.role === 'NGO')!;
      const newReq: DonationRequest = {
        id: `req-${Date.now().toString().slice(-5)}`,
        foodId: food.id,
        foodName: food.foodName,
        category: food.category,
        donorId: food.donorId,
        donorOrg: food.organizationName,
        pickupLocation: food.pickupLocation,
        ngoId: actor.id,
        ngoName: actor.fullName,
        ngoOrg: actor.organizationName,
        ngoPhone: actor.phone,
        requestedQuantity,
        unit: food.unit,
        pickupNote:
          pickupNote.trim() || 'Standard volunteer pickup within expiry window.',
        status: 'Pending',
        requestedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setRequests((prev) => [newReq, ...prev]);
      setFoodListings((prev) =>
        prev.map((f) =>
          f.id === food.id ? { ...f, status: 'Requested' } : f
        )
      );
      pushActivity(
        actor.fullName,
        actor.role,
        `Requested ${requestedQuantity} ${food.unit} of ${food.foodName}`,
        food.organizationName
      );
      showToast(`Request submitted to ${food.organizationName}.`);
      return { ok: true };
    },
    [foodListings, currentUser, users, pushActivity, showToast]
  );

  const updateRequestStatus = useCallback(
    (requestId: string, newStatus: RequestStatus) => {
      const req = requests.find((r) => r.id === requestId);
      if (!req) return;

      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status: newStatus, updatedAt: new Date().toISOString() }
            : r
        )
      );

      setFoodListings((prev) =>
        prev.map((f) => {
          if (f.id !== req.foodId) return f;
          if (newStatus === 'Completed') {
            return { ...f, status: 'Completed' };
          }
          if (newStatus === 'Rejected') {
            // Revert to Available if no other pending/approved requests remain for this item
            const otherActive = requests.some(
              (r) =>
                r.id !== requestId &&
                r.foodId === req.foodId &&
                (r.status === 'Pending' || r.status === 'Approved')
            );
            return { ...f, status: otherActive ? 'Requested' : 'Available' };
          }
          if (newStatus === 'Approved') {
            return { ...f, status: 'Requested' };
          }
          return f;
        })
      );

      if (currentUser) {
        pushActivity(
          currentUser.fullName,
          currentUser.role,
          `Marked request as ${newStatus} (${req.foodName})`,
          req.ngoOrg
        );
      }
      showToast(`Request status updated to ${newStatus}.`);
    },
    [requests, currentUser, pushActivity, showToast]
  );

  const submitContactInquiry = useCallback(
    (inquiry: Omit<ContactInquiry, 'id' | 'submittedAt'>) => {
      const record: ContactInquiry = {
        ...inquiry,
        id: `inq-${Date.now()}`,
        submittedAt: new Date().toISOString(),
      };
      setInquiries((prev) => [record, ...prev]);
      showToast('Inquiry received! Our SIH26234 nodal desk will respond soon.');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    setUsers(SEED_USERS);
    setFoodListings(SEED_FOOD_LISTINGS);
    setRequests(SEED_REQUESTS);
    setActivities(SEED_ACTIVITIES);
    setInquiries([]);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.FOODS);
    localStorage.removeItem(STORAGE_KEYS.REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVITIES);
    if (currentUser) {
      const resetMatch = SEED_USERS.find((u) => u.id === currentUser.id);
      setCurrentUser(resetMatch ?? null);
      if (!resetMatch) setCurrentPage('home');
    }
    showToast('Demo dataset restored to initial baseline.', 'info');
  }, [currentUser, showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      currentPage,
      navigate,
      currentUser,
      users,
      foodListings,
      requests,
      activities,
      toasts,
      dismissToast,
      showToast,
      login,
      demoLogin,
      register,
      logout,
      updateUserStatus,
      deleteUser,
      addFoodListing,
      updateFoodListing,
      deleteFoodListing,
      createFoodRequest,
      updateRequestStatus,
      submitContactInquiry,
      resetDemoData,
    }),
    [
      currentPage,
      navigate,
      currentUser,
      users,
      foodListings,
      requests,
      activities,
      toasts,
      dismissToast,
      showToast,
      login,
      demoLogin,
      register,
      logout,
      updateUserStatus,
      deleteUser,
      addFoodListing,
      updateFoodListing,
      deleteFoodListing,
      createFoodRequest,
      updateRequestStatus,
      submitContactInquiry,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
