Rails.application.routes.draw do

  get "/api/tickets", to: "api/v1/tickets#index"
  get "/api/summary", to: "api/v1/tickets#summary"
  get "/api/tickets/:id", to: "api/v1/tickets#show"
  post "/api/tickets", to: "api/v1/tickets#create"

  patch "/api/tickets/:id", to: "api/v1/tickets#update"
  delete "/api/tickets/:id", to: "api/v1/tickets#destroy"
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check
  get "/api/healthz" => "api/v1/tickets#health_check"
  root to: "api/v1/tickets#index"
  # Defines the root path route ("/")
  # root "posts#index"
end
