class TicketStore
  class << self

    def reset!
      @tickets = []
    end

    def all
      @tickets
    end

    def find(id)
      tickets.find { |t| t[:ticket_number] == id }   
    end

    def add(ticket_attrs)
      tickets << ticket_attrs
    end

    def delete(id)
      ticket = find(id)
      return false unless ticket
      tickets.delete(ticket)    
      true
    end

    private

    def tickets
      @tickets ||= []
    end
  end
end
TicketStore.reset!