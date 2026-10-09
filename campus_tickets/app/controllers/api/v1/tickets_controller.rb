require "csv"
class Api::V1::TicketsController < ApplicationController
  EXPECTED_HEADERS = ["ticket_id", "zone", "category", "priority", "opened_on", "closed_on", "estimated_hours", "summary"].freeze
  
  def initialize
    @csv_data = [] 
  end
  def index
    data_file = params[:path] || "campus-tickets.csv"
    file_path = Rails.root.join("db", data_file)
    @csv_data = CSV.read(file_path, headers: true)
      Rails.logger.info "SESSION ID: #{session.id}"
    unless @csv_data.headers == EXPECTED_HEADERS
    raise "Invalid or missing headers. Expected #{EXPECTED_HEADERS}, got #{@csv_data.headers}"
    end

    render json: @csv_data  
  end

  def summary
        render json: @csv_data  
  end

  def show
    
  end

  def create
    data_file = params[:path]
    file_path = Rails.root.join("db", data_file)

    @csv_data = CSV.read(file_path, headers: true)

    unless @csv_data.headers == EXPECTED_HEADERS
    raise "Invalid or missing headers. Expected #{EXPECTED_HEADERS}, got #{@csv_data.headers}"
    end
  end

  def update
    
  end

  def destroy
    
  end


end
