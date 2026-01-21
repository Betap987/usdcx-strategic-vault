;; USDCx Strategic Vault
;; Smart vault for USDCx on Stacks with predefined strategies

;; ============================================
;; CONSTANTS
;; ============================================

;; Available strategies
(define-constant STRATEGY-HOLD u0)
(define-constant STRATEGY-CONSERVATIVE u1)
(define-constant STRATEGY-GROWTH u2)

;; Estimated APY (basis points: 100 = 1%)
(define-constant APY-HOLD u0)
(define-constant APY-CONSERVATIVE u400)
(define-constant APY-GROWTH u1000)

;; Roles
(define-constant CONTRACT-OWNER tx-sender)

;; Errors
(define-constant ERR-NOT-AUTHORIZED (err u100))
(define-constant ERR-INSUFFICIENT-BALANCE (err u101))
(define-constant ERR-INVALID-AMOUNT (err u102))
(define-constant ERR-INVALID-STRATEGY (err u103))

;; ============================================
;; STORAGE
;; ============================================

;; User deposits
(define-map user-deposits principal uint)

;; Active strategy
(define-data-var active-strategy uint STRATEGY-CONSERVATIVE)

;; Total Value Locked
(define-data-var total-tvl uint u0)

;; ============================================
;; PRIVATE HELPERS
;; ============================================

(define-private (get-balance-internal (user principal))
  (default-to u0 (map-get? user-deposits user))
)

(define-private (is-valid-amount (amount uint))
  (> amount u0)
)

(define-private (is-valid-strategy (strategy uint))
  (or
    (is-eq strategy STRATEGY-HOLD)
    (is-eq strategy STRATEGY-CONSERVATIVE)
    (is-eq strategy STRATEGY-GROWTH)
  )
)

;; ============================================
;; READ-ONLY FUNCTIONS
;; ============================================

(define-read-only (get-user-balance (user principal))
  (ok (get-balance-internal user))
)

(define-read-only (get-active-strategy)
  (ok (var-get active-strategy))
)

(define-read-only (get-total-tvl)
  (ok (var-get total-tvl))
)

(define-read-only (get-estimated-apy)
  (let ((strategy (var-get active-strategy)))
    (ok
      (if (is-eq strategy STRATEGY-HOLD)
        APY-HOLD
        (if (is-eq strategy STRATEGY-CONSERVATIVE)
          APY-CONSERVATIVE
          APY-GROWTH
        )
      )
    )
  )
)

(define-read-only (get-vault-info)
  (ok {
    active-strategy: (var-get active-strategy),
    total-tvl: (var-get total-tvl),
    estimated-apy: (unwrap-panic (get-estimated-apy))
  })
)

(define-read-only (get-user-info (user principal))
  (ok {
    balance: (get-balance-internal user),
    vault-strategy: (var-get active-strategy),
    estimated-apy: (unwrap-panic (get-estimated-apy))
  })
)

;; ============================================
;; PUBLIC FUNCTIONS
;; ============================================

;; Deposit (USDCx simulated)
(define-public (deposit (amount uint))
  (let (
    (sender tx-sender)
    (current-balance (get-balance-internal sender))
  )
    (asserts! (is-valid-amount amount) ERR-INVALID-AMOUNT)

    (map-set user-deposits sender (+ current-balance amount))
    (var-set total-tvl (+ (var-get total-tvl) amount))

    (print {
      event: "deposit",
      user: sender,
      amount: amount,
      new-balance: (+ current-balance amount),
      tvl: (var-get total-tvl)
    })

    (ok true)
  )
)

;; Withdraw
(define-public (withdraw (amount uint))
  (let (
    (sender tx-sender)
    (current-balance (get-balance-internal sender))
  )
    (asserts! (is-valid-amount amount) ERR-INVALID-AMOUNT)
    (asserts! (>= current-balance amount) ERR-INSUFFICIENT-BALANCE)

    (map-set user-deposits sender (- current-balance amount))
    (var-set total-tvl (- (var-get total-tvl) amount))

    (print {
      event: "withdraw",
      user: sender,
      amount: amount,
      new-balance: (- current-balance amount),
      tvl: (var-get total-tvl)
    })

    (ok true)
  )
)

;; Change strategy (admin only)
(define-public (set-strategy (new-strategy uint))
  (let ((old-strategy (var-get active-strategy)))
    (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-NOT-AUTHORIZED)
    (asserts! (is-valid-strategy new-strategy) ERR-INVALID-STRATEGY)

    (var-set active-strategy new-strategy)

    (print {
      event: "strategy-changed",
      old-strategy: old-strategy,
      new-strategy: new-strategy,
      new-apy: (unwrap-panic (get-estimated-apy))
    })

    (ok true)
  )
)

;; Emergency withdraw

(define-public (emergency-withdraw)
  (let (
    (sender tx-sender)
    (full-balance (get-balance-internal sender))
  )
    (asserts! (> full-balance u0) ERR-INSUFFICIENT-BALANCE)
    
    ;; Llamar a withdraw con el balance completo
    (try! (withdraw full-balance))
    
    (print {
      event: "emergency-withdraw",
      user: sender,
      amount: full-balance
    })
    
    (ok true)
  )
)