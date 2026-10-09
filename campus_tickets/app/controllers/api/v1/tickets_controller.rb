class Api::V1::TicketsController < ApplicationController
  def index
        DEFAULT_DATA_FILE = params[:path] || "campus-tickets.csv"
  end


  def create
  end

  def summary
    
  end
end
